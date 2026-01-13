import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown, Activity, Zap, Newspaper, AlertCircle } from 'lucide-react'
import { useWebSocket } from '../hooks/useWebSocket'
import { marketDataAPI, marketNewsAPI } from '../services/api'
import { filterValidStocks, getTopGainers, getTopLosers, formatStockQuote } from '../utils/stockFormatter'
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

const POPULAR_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'V', 'JNJ',
  'WMT', 'PG', 'MA', 'UNH', 'HD', 'DIS', 'BAC', 'ADBE', 'NFLX', 'CRM',
  'INTC', 'AMD', 'QCOM', 'AVGO', 'CSCO', 'ORCL', 'IBM', 'GS', 'MS', 'C',
  'WFC', 'COF', 'AXP', 'PYPL', 'SQ', 'XOM', 'CVX', 'COP', 'T', 'VZ'
]
const BATCH_SIZE = 20

function Dashboard() {
  const navigate = useNavigate()
  const { liveData, topMovers: wsTopMovers, marketNews: wsMarketNews, isConnected } = useWebSocket()
  const [topGainers, setTopGainers] = useState([])
  const [topLosers, setTopLosers] = useState([])
  const [marketNews, setMarketNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [error, setError] = useState(null)

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const allQuotes = {}
      for (let i = 0; i < POPULAR_STOCKS.length; i += BATCH_SIZE) {
        try {
          const batch = POPULAR_STOCKS.slice(i, i + BATCH_SIZE)
          const quotesResponse = await marketDataAPI.getQuotes(batch)
          Object.assign(allQuotes, quotesResponse.data?.quotes || {})
        } catch (err) {
        }
      }

      const validQuotes = filterValidStocks(allQuotes)

      if (validQuotes.length > 0) {
        setTopGainers(getTopGainers(validQuotes))
        setTopLosers(getTopLosers(validQuotes))
        setLastUpdate(Date.now())
        setError(null)
      } else {
        setError('Aucune donnée disponible pour le moment. Vérifiez votre connexion.')
      }

      const newsResponse = await marketNewsAPI.getMarketNews(10)
      if (newsResponse.data?.news) {
        setMarketNews(newsResponse.data.news)
      }
    } catch (err) {
      setError('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadInitialData()
    const timeout = setTimeout(() => {
      if (topGainers.length === 0 && topLosers.length === 0) {
        loadInitialData()
      }
    }, 3000)
    return () => clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (wsTopMovers) {
      if (wsTopMovers.gainers?.length > 0) {
        setTopGainers(wsTopMovers.gainers.slice(0, 5).map(formatStockQuote))
      }
      if (wsTopMovers.losers?.length > 0) {
        setTopLosers(wsTopMovers.losers.slice(0, 5).map(formatStockQuote))
      }
      if (wsTopMovers.timestamp) {
        setLastUpdate(new Date(wsTopMovers.timestamp).getTime())
      }
      setLoading(false)
      setError(null)
    }
  }, [wsTopMovers])

  useEffect(() => {
    if (wsMarketNews?.news) {
      setMarketNews(wsMarketNews.news.slice(0, 10))
    }
  }, [wsMarketNews])

  const handleSymbolClick = useCallback((symbol) => {
    navigate(`/symbol/${symbol}`)
  }, [navigate])

  return (
    <div className="dashboard">
      <div className="container">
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

        <MarketSummary
          gainers={topGainers}
          losers={topLosers}
          liveData={liveData}
        />

        <div className="dashboard-grid">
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

          <div className="dashboard-section full-width">
            <div className="section-header">
              <Newspaper className="section-icon" size={24} />
              <h2>Actualités du Jour Affectant le Marché</h2>
            </div>
            <MarketNews news={marketNews} />
          </div>

          <div className="dashboard-section full-width">
            <div className="section-header">
              <Activity className="section-icon" size={24} />
              <h2>Indices Majeurs</h2>
            </div>
            <LiveMarketWidget data={liveData} />
          </div>

          <div className="dashboard-section full-width">
            <div className="section-header">
              <Zap className="section-icon" size={24} />
              <h2>Prédictions du Jour</h2>
            </div>
            <PredictionHighlights onSymbolClick={handleSymbolClick} />
          </div>

          <div className="dashboard-section full-width">
            <div className="section-header">
              <Zap className="section-icon" size={24} />
              <h2>Prédictions pour le Lendemain</h2>
            </div>
            <TomorrowPredictions onSymbolClick={handleSymbolClick} />
          </div>

          <div className="dashboard-section full-width">
            <div className="section-header">
              <TrendingUp className="section-icon" size={24} />
              <h2>Top Actions PEA - Meilleures Opportunités</h2>
            </div>
            <PEAStocks onStockClick={handleSymbolClick} />
          </div>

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
