import { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown, Activity, Zap, Newspaper, AlertCircle, TrendingUp as UpIcon } from 'lucide-react'
import { marketDataAPI, marketNewsAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import { useCache } from '../hooks/useCache'
import LiveMarketWidget from '../components/LiveMarketWidget'
import TopMovers from '../components/TopMovers'
import QuickSearch from '../components/QuickSearch'
import PredictionHighlights from '../components/PredictionHighlights'
import MarketNews from '../components/MarketNews'
import MarketSummary from '../components/MarketSummary'
import TomorrowPredictions from '../components/TomorrowPredictions'
import PEAStocks from '../components/PEAStocks'
import Commodities from '../components/Commodities'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  const { liveData, isConnected } = useWebSocket()
  const { get, set } = useCache()
  const [topGainers, setTopGainers] = useState([])
  const [topLosers, setTopLosers] = useState([])
  const [marketNews, setMarketNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [error, setError] = useState(null)

  // Symboles populaires à suivre pour les top movers
  const popularSymbols = useMemo(() => [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'V', 'JNJ',
    'WMT', 'PG', 'MA', 'UNH', 'HD', 'DIS', 'BAC', 'ADBE', 'NFLX', 'CRM'
  ], [])

  const loadTopMovers = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Vérifier le cache d'abord
      const cacheKey = 'top_movers'
      const cached = get(cacheKey)
      if (cached && cached.gainers && cached.losers) {
        const cacheAge = Date.now() - (cached.timestamp || 0)
        if (cacheAge < 30000) { // 30 secondes
          setTopGainers(cached.gainers)
          setTopLosers(cached.losers)
          setLastUpdate(cached.timestamp)
          setLoading(false)
          return
        }
      }

      // Récupérer les données
      const response = await marketDataAPI.getQuotes(popularSymbols)
      
      // Le backend retourne { quotes: {...}, timestamp: ..., count: ... }
      const quotesData = response.data?.quotes || {}
      const quotes = Object.values(quotesData)
        .filter(q => q && !q.error && q.price !== undefined && q.price !== null && q.price > 0)
      
      if (quotes.length === 0) {
        setError('Aucune donnée disponible')
        setTopGainers([])
        setTopLosers([])
        setLoading(false)
        return
      }
      
      // Trier par variation
      const sorted = [...quotes].sort((a, b) => {
        const aChange = a.change_percent || 0
        const bChange = b.change_percent || 0
        return bChange - aChange
      })
      
      // Top gainers (variations positives)
      const gainers = sorted
        .filter(q => (q.change_percent || 0) > 0)
        .slice(0, 5)
        .map(q => ({
          symbol: q.symbol,
          price: parseFloat(q.price) || 0,
          change: parseFloat(q.change) || 0,
          change_percent: parseFloat(q.change_percent) || 0
        }))
      
      // Top losers (variations négatives)
      const losers = sorted
        .filter(q => (q.change_percent || 0) < 0)
        .slice(-5)
        .reverse()
        .map(q => ({
          symbol: q.symbol,
          price: parseFloat(q.price) || 0,
          change: parseFloat(q.change) || 0,
          change_percent: parseFloat(q.change_percent) || 0
        }))

      setTopGainers(gainers)
      setTopLosers(losers)
      const now = Date.now()
      setLastUpdate(now)
      
      // Mettre en cache
      set(cacheKey, { 
        gainers, 
        losers, 
        timestamp: now 
      })
    } catch (err) {
      console.error('Erreur chargement top movers:', err)
      setError(err.message || 'Erreur lors du chargement des données')
      setTopGainers([])
      setTopLosers([])
    } finally {
      setLoading(false)
    }
  }, [popularSymbols, get, set])

  const loadMarketNews = useCallback(async () => {
    try {
      const cacheKey = 'market_news'
      const cached = get(cacheKey)
      if (cached && cached.news) {
        const cacheAge = Date.now() - (cached.timestamp || 0)
        if (cacheAge < 300000) { // 5 minutes
          setMarketNews(cached.news)
          return
        }
      }

      const response = await marketNewsAPI.getMarketNews(10)
      const data = response.data
      
      if (data.news) {
        setMarketNews(data.news)
        set(cacheKey, { news: data.news, timestamp: Date.now() })
      }
    } catch (err) {
      console.error('Erreur chargement market news:', err)
    }
  }, [get, set])

  useEffect(() => {
    let isMounted = true
    
    const loadData = async () => {
      if (isMounted) {
        await Promise.all([
          loadTopMovers(),
          loadMarketNews()
        ])
      }
    }
    
    loadData()
    
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(() => {
      if (isMounted) {
        loadTopMovers()
      }
    }, 30000)
    
    // Rafraîchir les news toutes les 5 minutes
    const newsInterval = setInterval(() => {
      if (isMounted) {
        loadMarketNews()
      }
    }, 300000)
    
    return () => {
      isMounted = false
      clearInterval(interval)
      clearInterval(newsInterval)
    }
  }, [loadTopMovers, loadMarketNews])

  const handleSymbolClick = useCallback((symbol) => {
    navigate(`/symbol/${symbol}`)
  }, [navigate])

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header avec statut */}
        <div className="dashboard-header">
          <div>
            <h1>Marchés Boursiers en Temps Réel</h1>
            <p className="dashboard-subtitle">
              Suivez les principales hausses et baisses du jour
            </p>
          </div>
          <div className="status-bar">
            {isConnected ? (
              <span className="live-indicator">
                <Activity size={14} />
                LIVE
              </span>
            ) : (
              <span className="status-offline">Hors ligne</span>
            )}
            {lastUpdate && (
              <span className="last-update">
                Mis à jour: {new Date(lastUpdate).toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        <QuickSearch onSymbolSelect={handleSymbolClick} />

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            <p>{error}</p>
          </div>
        )}

        {/* Résumé du marché */}
        <MarketSummary 
          gainers={topGainers} 
          losers={topLosers}
          liveData={liveData}
        />

        <div className="dashboard-grid">
          {/* Top Gainers */}
          <div className="dashboard-section">
            <div className="section-header">
              <TrendingUp className="section-icon gainers" size={24} />
              <h2>Top Gainers du Jour</h2>
            </div>
            <TopMovers 
              movers={topGainers} 
              type="gainers"
              loading={loading}
              onClick={handleSymbolClick}
            />
          </div>

          {/* Top Losers */}
          <div className="dashboard-section">
            <div className="section-header">
              <TrendingDown className="section-icon losers" size={24} />
              <h2>Top Losers du Jour</h2>
            </div>
            <TopMovers 
              movers={topLosers} 
              type="losers"
              loading={loading}
              onClick={handleSymbolClick}
            />
          </div>

          {/* Actualités du marché */}
          <div className="dashboard-section full-width">
            <div className="section-header">
              <Newspaper className="section-icon" size={24} />
              <h2>Actualités du Jour Affectant le Marché</h2>
            </div>
            <MarketNews news={marketNews} />
          </div>

          {/* Marchés en Direct */}
          <div className="dashboard-section full-width">
            <div className="section-header">
              <Activity className="section-icon" size={24} />
              <h2>Indices Majeurs</h2>
            </div>
            <LiveMarketWidget data={liveData} />
          </div>

          {/* Prédictions du Jour */}
          <div className="dashboard-section full-width">
            <div className="section-header">
              <Zap className="section-icon" size={24} />
              <h2>Prédictions du Jour</h2>
            </div>
            <PredictionHighlights onSymbolClick={handleSymbolClick} />
          </div>

          {/* Prédictions pour le Lendemain */}
          <div className="dashboard-section full-width">
            <div className="section-header">
              <Zap className="section-icon" size={24} />
              <h2>Prédictions pour le Lendemain</h2>
            </div>
            <TomorrowPredictions onSymbolClick={handleSymbolClick} />
          </div>

          {/* Top Actions PEA */}
          <div className="dashboard-section full-width">
            <div className="section-header">
              <TrendingUp className="section-icon" size={24} />
              <h2>Top Actions PEA - Meilleures Opportunités</h2>
            </div>
            <PEAStocks onStockClick={handleSymbolClick} />
          </div>

          {/* Matières Premières */}
          <div className="dashboard-section full-width">
            <div className="section-header">
              <Activity className="section-icon" size={24} />
              <h2>Matières Premières</h2>
            </div>
            <Commodities />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
