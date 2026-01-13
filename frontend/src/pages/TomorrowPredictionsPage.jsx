import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, TrendingUp, TrendingDown, Target, AlertCircle, BarChart3, Filter, Activity } from 'lucide-react'
import { tomorrowPredictionsAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import LoadingSpinner from '../components/LoadingSpinner'
import './TomorrowPredictionsPage.css'

function TomorrowPredictionsPage() {
  const navigate = useNavigate()
  const { predictions: wsPredictions, symbolQuotes, subscribeSymbol, unsubscribeSymbol, isConnected } = useWebSocket()
  const [predictions, setPredictions] = useState([])
  const [filteredPredictions, setFilteredPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (wsPredictions && wsPredictions.predictions) {
      const symbols = wsPredictions.predictions.map(p => p.symbol)

      symbols.forEach(symbol => {
        subscribeSymbol(symbol)
      })

      return () => {

        symbols.forEach(symbol => {
          unsubscribeSymbol(symbol)
        })
      }
    }
  }, [wsPredictions, subscribeSymbol, unsubscribeSymbol])

  useEffect(() => {
    if (wsPredictions && wsPredictions.predictions) {
      const updatedPredictions = wsPredictions.predictions.map(p => {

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

      setPredictions(updatedPredictions)
      setLoading(false)
      setError(null)
    }
  }, [wsPredictions, symbolQuotes])

  useEffect(() => {
    if (!wsPredictions) {
      loadPredictions()
    }
  }, [])

  useEffect(() => {
    applyFilter()
  }, [filter, predictions])

  const loadPredictions = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await tomorrowPredictionsAPI.getTopPredictions(50)
      setPredictions(response.data.predictions || [])
    } catch (err) {
      console.error('Erreur chargement prédictions:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const applyFilter = () => {
    let filtered = [...predictions]

    switch (filter) {
      case 'bullish':
        filtered = filtered.filter(p => p.sentiment?.includes('haussier'))
        break
      case 'bearish':
        filtered = filtered.filter(p => p.sentiment?.includes('baissier'))
        break
      case 'high-confidence':
        filtered = filtered.filter(p => p.confidence >= 70)
        break
      default:
        break
    }

    setFilteredPredictions(filtered)
  }

  if (loading) {
    return (
      <div className="predictions-page-loading">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="predictions-page-error">
        <AlertCircle size={48} />
        <h2>Erreur</h2>
        <p>{error}</p>
        <button onClick={loadPredictions}>Réessayer</button>
      </div>
    )
  }

  return (
    <div className="tomorrow-predictions-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Calendar size={32} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h1>Prédictions pour le Lendemain</h1>
              {isConnected && (
                <div className="live-badge-page">
                  <Activity size={14} />
                  <span>LIVE</span>
                </div>
              )}
            </div>
            <p>Analyses ML et techniques pour anticiper les mouvements de marché</p>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <div className="stat-value">{predictions.length}</div>
            <div className="stat-label">Prédictions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {predictions.filter(p => p.confidence >= 70).length}
            </div>
            <div className="stat-label">Haute Confiance</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {predictions.filter(p => p.sentiment?.includes('haussier')).length}
            </div>
            <div className="stat-label">Haussier</div>
          </div>
        </div>
      </div>

      <div className="page-filters">
        <div className="filters">
          <Filter size={20} />
          <span>Filtres:</span>
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Toutes
          </button>
          <button
            className={`filter-btn ${filter === 'bullish' ? 'active' : ''}`}
            onClick={() => setFilter('bullish')}
          >
            Haussier
          </button>
          <button
            className={`filter-btn ${filter === 'bearish' ? 'active' : ''}`}
            onClick={() => setFilter('bearish')}
          >
            Baissier
          </button>
          <button
            className={`filter-btn ${filter === 'high-confidence' ? 'active' : ''}`}
            onClick={() => setFilter('high-confidence')}
          >
            Haute Confiance
          </button>
        </div>
      </div>

      <div className="predictions-grid">
        {filteredPredictions.map((pred, index) => (
          <div
            key={pred.symbol}
            className={`prediction-card-detailed ${pred.sentiment}`}
            onClick={() => navigate(`/symbol/${pred.symbol}`)}
          >
            <div className="prediction-rank">#{index + 1}</div>
            <div className="prediction-main">
              <div className="prediction-symbol-large">{pred.symbol}</div>
              <div className="prediction-price-flow">
                <span className="current-price">${pred.current_price?.toFixed(2)}</span>
                <span className="arrow">→</span>
                <span className={`predicted-price ${pred.predicted_change >= 0 ? 'positive' : 'negative'}`}>
                  ${pred.predicted_price?.toFixed(2)}
                </span>
              </div>
              <div className={`prediction-change-large ${pred.predicted_change >= 0 ? 'positive' : 'negative'}`}>
                {pred.predicted_change >= 0 ? (
                  <TrendingUp size={20} />
                ) : (
                  <TrendingDown size={20} />
                )}
                <span>
                  {pred.predicted_change >= 0 ? '+' : ''}{pred.predicted_change?.toFixed(2)}
                  ({pred.predicted_change >= 0 ? '+' : ''}{pred.predicted_change_percent?.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="prediction-details-grid">
              <div className="detail-item">
                <span className="detail-label">Confiance</span>
                <div className={`confidence-bar confidence-${Math.floor(pred.confidence / 25)}`}>
                  <div
                    className="confidence-fill"
                    style={{ width: `${pred.confidence}%` }}
                  />
                  <span className="confidence-value">{pred.confidence}%</span>
                </div>
              </div>
              <div className="detail-item">
                <span className="detail-label">Sentiment</span>
                <span className={`sentiment-badge sentiment-${pred.sentiment}`}>
                  {pred.sentiment}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Recommandation</span>
                <span className={`recommendation-badge ${pred.recommendation?.toLowerCase()}`}>
                  <Target size={14} />
                  {pred.recommendation}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Risque</span>
                <span className={`risk-badge risk-${pred.risk_level}`}>
                  {pred.risk_level}
                </span>
              </div>
            </div>

            {pred.support && pred.resistance && (
              <div className="prediction-levels-detailed">
                <div className="level-item support">
                  <span className="level-label">Support</span>
                  <span className="level-value">${pred.support.toFixed(2)}</span>
                </div>
                <div className="level-item resistance">
                  <span className="level-label">Résistance</span>
                  <span className="level-value">${pred.resistance.toFixed(2)}</span>
                </div>
              </div>
            )}

            {pred.technical_indicators && (
              <div className="prediction-indicators">
                <h4>Indicateurs Techniques</h4>
                <div className="indicators-grid">
                  {pred.technical_indicators.rsi && (
                    <div className="indicator-item">
                      <span>RSI:</span>
                      <span>{pred.technical_indicators.rsi.toFixed(1)}</span>
                    </div>
                  )}
                  {pred.technical_indicators.macd !== null && (
                    <div className="indicator-item">
                      <span>MACD:</span>
                      <span>{pred.technical_indicators.macd.toFixed(2)}</span>
                    </div>
                  )}
                  {pred.technical_indicators.trend && (
                    <div className="indicator-item">
                      <span>Tendance:</span>
                      <span className={`trend-${pred.technical_indicators.trend}`}>
                        {pred.technical_indicators.trend}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredPredictions.length === 0 && (
        <div className="no-results">
          <p>Aucune prédiction ne correspond aux filtres sélectionnés</p>
        </div>
      )}
    </div>
  )
}

export default TomorrowPredictionsPage
