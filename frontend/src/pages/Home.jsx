import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrendingUp, TrendingDown, Calendar, Briefcase, Package, Newspaper, BarChart3, ArrowRight, Activity } from 'lucide-react'
import { marketDataAPI, tomorrowPredictionsAPI, peaAPI, commoditiesAPI, marketNewsAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import { filterValidStocks, getTopGainers, getTopLosers, formatStockQuote } from '../utils/stockFormatter'
import LoadingSpinner from '../components/LoadingSpinner'
import './Home.css'

const POPULAR_STOCKS_1 = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA', 'META', 'AMZN', 'NFLX', 'DIS', 'WMT']
const POPULAR_STOCKS_2 = ['JPM', 'BAC', 'V', 'MA', 'JNJ', 'UNH', 'HD', 'ADBE', 'CRM', 'INTC']

function Home() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const { liveData, topMovers: wsTopMovers, predictions: wsPredictions, peaStocks: wsPeaStocks, commodities: wsCommodities, symbolQuotes, subscribeSymbol, unsubscribeSymbol, isConnected } = useWebSocket()
  const [stats, setStats] = useState({
    topGainers: [],
    topLosers: [],
    topPredictions: [],
    topPEA: [],
    commodities: [],
    news: []
  })

  useEffect(() => {
    loadHomeData()
  }, [])

  useEffect(() => {
    if (wsPredictions && wsPredictions.predictions) {
      const symbols = wsPredictions.predictions.slice(0, 5).map(p => p.symbol)
      symbols.forEach(symbol => subscribeSymbol(symbol))

      return () => {
        symbols.forEach(symbol => unsubscribeSymbol(symbol))
      }
    }
  }, [wsPredictions, subscribeSymbol, unsubscribeSymbol])

  useEffect(() => {
    if (wsPredictions && wsPredictions.predictions) {
      const updatedPredictions = wsPredictions.predictions.slice(0, 5).map(p => {
        const realTimeQuote = symbolQuotes.get(p.symbol)
        const currentPrice = realTimeQuote?.price || p.current_price
        const predictedChange = p.predicted_price - currentPrice
        const predictedChangePercent = currentPrice > 0 ? (predictedChange / currentPrice) * 100 : p.predicted_change_percent

        return {
          ...p,
          current_price: currentPrice,
          predicted_change: predictedChange,
          predicted_change_percent: predictedChangePercent
        }
      })

      setStats(prev => ({
        ...prev,
        topPredictions: updatedPredictions
      }))
    }
  }, [wsPredictions, symbolQuotes])

  useEffect(() => {
    if (wsPeaStocks && wsPeaStocks.stocks) {
      setStats(prev => ({
        ...prev,
        topPEA: wsPeaStocks.stocks.slice(0, 5)
      }))
    }
  }, [wsPeaStocks])

  useEffect(() => {
    if (wsCommodities && wsCommodities.commodities) {
      setStats(prev => ({
        ...prev,
        commodities: wsCommodities.commodities.slice(0, 6)
      }))
    }
  }, [wsCommodities])

  useEffect(() => {
    if (wsTopMovers) {
      if (wsTopMovers.gainers?.length > 0) {
        setStats(prev => ({ ...prev, topGainers: wsTopMovers.gainers.slice(0, 5).map(formatStockQuote) }))
      }
      if (wsTopMovers.losers?.length > 0) {
        setStats(prev => ({ ...prev, topLosers: wsTopMovers.losers.slice(0, 5).map(formatStockQuote) }))
      }
    }
  }, [wsTopMovers])

  useEffect(() => {
    if (!wsTopMovers && liveData?.data?.quotes) {
      const validQuotes = filterValidStocks(liveData.data.quotes)
      setStats(prev => ({
        ...prev,
        topGainers: getTopGainers(validQuotes),
        topLosers: getTopLosers(validQuotes)
      }))
    }
  }, [liveData, wsTopMovers])

  const loadHomeData = async () => {
    try {
      setLoading(true)

      const [gainersData, losersData, predictionsData, peaData, commoditiesData, newsData] = await Promise.allSettled([
        marketDataAPI.getQuotes(POPULAR_STOCKS_1),
        marketDataAPI.getQuotes(POPULAR_STOCKS_2),
        tomorrowPredictionsAPI.getTopPredictions(5),
        peaAPI.getTopStocks(5),
        commoditiesAPI.getCommodities(6),
        marketNewsAPI.getMarketNews(6)
      ])

      const allQuotes = {
        ...(gainersData.status === 'fulfilled' ? gainersData.value.data.quotes || {} : {}),
        ...(losersData.status === 'fulfilled' ? losersData.value.data.quotes || {} : {})
      }

      const validQuotes = filterValidStocks(allQuotes)

      setStats({
        topGainers: getTopGainers(validQuotes),
        topLosers: getTopLosers(validQuotes),
        topPredictions: predictionsData.status === 'fulfilled' ? (predictionsData.value.data.predictions || []).slice(0, 5) : [],
        topPEA: peaData.status === 'fulfilled' ? (peaData.value.data.stocks || []).slice(0, 5) : [],
        commodities: commoditiesData.status === 'fulfilled' ? (commoditiesData.value.data.commodities || []).slice(0, 6) : [],
        news: newsData.status === 'fulfilled' ? (newsData.value.data.news || []).slice(0, 6) : []
      })
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="home-loading">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="home">
      <div className="home-hero">
        <div className="hero-content">
          <div className="hero-header">
            <h1 className="hero-title">Plateforme d'Analyse Boursière</h1>
            {isConnected && (
              <div className="live-badge">
                <Activity size={14} />
                <span>LIVE</span>
              </div>
            )}
          </div>
          <p className="hero-subtitle">
            Prédictions intelligentes, analyses techniques et opportunités d'investissement en temps réel
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>
              Accéder au Dashboard
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="home-sections">
        <section className="home-section">
          <div className="section-header">
            <div>
              <h2>Mouvements du Marché</h2>
              <p>Les principales hausses et baisses du jour</p>
            </div>
            <button className="btn-link" onClick={() => navigate('/dashboard')}>
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="section-grid">
            <div className="card gainers-card">
              <div className="card-header">
                <TrendingUp size={24} />
                <h3>Top Gainers</h3>
              </div>
              <div className="card-content">
                {stats.topGainers.length > 0 ? (
                  <ul className="stock-list">
                    {stats.topGainers.map((stock, i) => (
                      <li
                        key={`${stock.symbol}-${i}`}
                        className="stock-item"
                        onClick={() => navigate(`/symbol/${stock.symbol}`)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(`/symbol/${stock.symbol}`);
                          }
                        }}
                      >
                        <div className="stock-info">
                          <span className="stock-symbol">{stock.symbol}</span>
                          {stock.name && stock.name !== stock.symbol && (
                            <span className="stock-name" title={stock.name}>{stock.name}</span>
                          )}
                        </div>
                        <span className="stock-price">${(stock.price || 0).toFixed(2)}</span>
                        <span className="stock-change positive">
                          +{(stock.change_percent || 0).toFixed(2)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-state">Aucune donnée disponible</p>
                )}
              </div>
            </div>
            <div className="card losers-card">
              <div className="card-header">
                <TrendingDown size={24} />
                <h3>Top Losers</h3>
              </div>
              <div className="card-content">
                {stats.topLosers.length > 0 ? (
                  <ul className="stock-list">
                    {stats.topLosers.map((stock, i) => (
                      <li
                        key={`${stock.symbol}-${i}`}
                        className="stock-item"
                        onClick={() => navigate(`/symbol/${stock.symbol}`)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(`/symbol/${stock.symbol}`);
                          }
                        }}
                      >
                        <div className="stock-info">
                          <span className="stock-symbol">{stock.symbol}</span>
                          {stock.name && stock.name !== stock.symbol && (
                            <span className="stock-name" title={stock.name}>{stock.name}</span>
                          )}
                        </div>
                        <span className="stock-price">${(stock.price || 0).toFixed(2)}</span>
                        <span className="stock-change negative">
                          {(stock.change_percent || 0).toFixed(2)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-state">Aucune donnée disponible</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="section-header">
            <div>
              <h2>Prédictions pour le Lendemain</h2>
              <p>Analyses ML et techniques pour anticiper les mouvements</p>
            </div>
            <button className="btn-link" onClick={() => navigate('/predictions/tomorrow')}>
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="card predictions-card">
            <div className="card-header">
              <Calendar size={24} />
              <h3>Top 5 Prédictions</h3>
            </div>
            <div className="card-content">
              {stats.topPredictions.length > 0 ? (
                <div className="predictions-preview">
                  {stats.topPredictions.map((pred, i) => (
                    <div key={i} className="prediction-preview-item">
                      <div className="pred-preview-symbol">{pred.symbol}</div>
                      <div className="pred-preview-price">
                        ${pred.current_price?.toFixed(2)} → ${pred.predicted_price?.toFixed(2)}
                      </div>
                      <div className={`pred-preview-change ${pred.predicted_change >= 0 ? 'positive' : 'negative'}`}>
                        {pred.predicted_change >= 0 ? '+' : ''}{pred.predicted_change_percent?.toFixed(2)}%
                      </div>
                      <div className="pred-preview-confidence">{pred.confidence}%</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">Aucune prédiction disponible</p>
              )}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="section-header">
            <div>
              <h2>Top Actions PEA</h2>
              <p>Meilleures opportunités pour votre Plan d'Épargne en Actions</p>
            </div>
            <button className="btn-link" onClick={() => navigate('/pea')}>
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="card pea-card">
            <div className="card-header">
              <Briefcase size={24} />
              <h3>Top 5 Actions PEA</h3>
            </div>
            <div className="card-content">
              {stats.topPEA.length > 0 ? (
                <div className="pea-preview">
                  {stats.topPEA.map((stock, i) => (
                    <div key={i} className="pea-preview-item">
                      <div className="pea-preview-rank">#{i + 1}</div>
                      <div className="pea-preview-info">
                        <div className="pea-preview-symbol">{stock.symbol}</div>
                        <div className="pea-preview-name">{stock.name}</div>
                      </div>
                      <div className="pea-preview-price">€{stock.price?.toFixed(2)}</div>
                      <div className={`pea-preview-change ${stock.change_percent >= 0 ? 'positive' : 'negative'}`}>
                        {stock.change_percent >= 0 ? '+' : ''}{stock.change_percent?.toFixed(2)}%
                      </div>
                      <div className="pea-preview-score">{stock.score}/100</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">Aucune donnée disponible</p>
              )}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="section-header">
            <div>
              <h2>Matières Premières</h2>
              <p>Suivi des commodities en temps réel</p>
            </div>
            <button className="btn-link" onClick={() => navigate('/commodities')}>
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="card commodities-card">
            <div className="card-header">
              <Package size={24} />
              <h3>Principales Commodities</h3>
            </div>
            <div className="card-content">
              {stats.commodities.length > 0 ? (
                <div className="commodities-preview">
                  {stats.commodities.map((commodity, i) => (
                    <div key={i} className="commodity-preview-item">
                      <div className="commodity-preview-name">{commodity.name}</div>
                      <div className="commodity-preview-price">${commodity.price?.toFixed(2)}</div>
                      <div className={`commodity-preview-change ${commodity.change_percent >= 0 ? 'positive' : 'negative'}`}>
                        {commodity.change_percent >= 0 ? '+' : ''}{commodity.change_percent?.toFixed(2)}%
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">Aucune donnée disponible</p>
              )}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="section-header">
            <div>
              <h2>Actualités du Marché</h2>
              <p>Événements qui impactent les marchés</p>
            </div>
            <button className="btn-link" onClick={() => navigate('/news')}>
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="card news-card">
            <div className="card-header">
              <Newspaper size={24} />
              <h3>Dernières Actualités</h3>
            </div>
            <div className="card-content">
              {stats.news.length > 0 ? (
                <div className="news-preview">
                  {stats.news.map((item, i) => (
                    <div key={i} className="news-preview-item">
                      <div className="news-preview-content">
                        <div className="news-preview-title">{item.title || item.snippet}</div>
                        <div className="news-preview-meta">
                          {item.source && (
                            <div className="news-preview-source">
                              {item.source_url && item.source_url !== '#' ? (
                                <a
                                  href={item.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="source-link"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {item.source}
                                </a>
                              ) : (
                                <span>{item.source}</span>
                              )}
                            </div>
                          )}
                          {item.affected_symbols && item.affected_symbols.length > 0 && (
                            <div className="news-preview-symbols">
                              <span className="symbols-label">Actions:</span>
                              {item.affected_symbols.map((symbol, idx) => (
                                <span key={idx} className="symbol-badge" onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/symbol/${symbol}`);
                                }}>
                                  {symbol}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {item.impact && (
                        <div className={`news-preview-impact impact-${item.impact >= 3 ? 'high' : item.impact >= 2 ? 'medium' : 'low'}`}>
                          Impact {item.impact >= 3 ? 'Élevé' : item.impact >= 2 ? 'Moyen' : 'Faible'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">Aucune actualité disponible</p>
              )}
            </div>
          </div>
        </section>

        <section className="home-section">
          <h2>Accès Rapide</h2>
          <div className="quick-actions">
            <button className="quick-action-card" onClick={() => navigate('/predictions/tomorrow')}>
              <Calendar size={32} />
              <h3>Prédictions Lendemain</h3>
              <p>Analyses détaillées pour demain</p>
            </button>
            <button className="quick-action-card" onClick={() => navigate('/pea')}>
              <Briefcase size={32} />
              <h3>Actions PEA</h3>
              <p>Opportunités d'investissement</p>
            </button>
            <button className="quick-action-card" onClick={() => navigate('/commodities')}>
              <Package size={32} />
              <h3>Matières Premières</h3>
              <p>Suivi des commodities</p>
            </button>
            <button className="quick-action-card" onClick={() => navigate('/dashboard')}>
              <BarChart3 size={32} />
              <h3>Dashboard Complet</h3>
              <p>Vue d'ensemble du marché</p>
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Home
