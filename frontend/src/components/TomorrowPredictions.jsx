import { useState, useEffect, memo } from 'react'
import { Calendar, TrendingUp, TrendingDown, AlertCircle, Target } from 'lucide-react'
import { tomorrowPredictionsAPI } from '../services/api'
import LoadingSpinner from './LoadingSpinner'
import './TomorrowPredictions.css'

const TomorrowPredictions = memo(function TomorrowPredictions({ onSymbolClick }) {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadPredictions()
  }, [])

  const loadPredictions = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await tomorrowPredictionsAPI.getTopPredictions(10)
      const preds = response.data?.predictions || []
      setPredictions(preds)
      
      if (preds.length === 0) {
        setError('Aucune prédiction disponible pour le moment')
      }
    } catch (err) {
      console.error('Erreur chargement prédictions:', err)
      setError(err.response?.data?.error || err.message || 'Erreur lors du chargement des prédictions')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="predictions-error">
        <AlertCircle size={20} />
        <p>Erreur: {error}</p>
      </div>
    )
  }

  if (!predictions || predictions.length === 0) {
    return (
      <div className="predictions-empty">
        <p>Aucune prédiction disponible</p>
      </div>
    )
  }

  return (
    <div className="tomorrow-predictions">
      <div className="predictions-header">
        <Calendar size={20} />
        <span>Prédictions pour le lendemain</span>
      </div>
      <div className="predictions-grid">
        {predictions.map((pred, index) => (
          <div
            key={pred.symbol}
            className={`prediction-card ${pred.sentiment}`}
            onClick={() => onSymbolClick && onSymbolClick(pred.symbol)}
          >
            <div className="prediction-header">
              <div className="prediction-symbol">{pred.symbol}</div>
              <div className={`prediction-confidence confidence-${Math.floor(pred.confidence / 25)}`}>
                {pred.confidence}%
              </div>
            </div>
            <div className="prediction-price">
              <span className="current">${pred.current_price.toFixed(2)}</span>
              <span className="arrow">→</span>
              <span className={`predicted ${pred.predicted_change >= 0 ? 'positive' : 'negative'}`}>
                ${pred.predicted_price.toFixed(2)}
              </span>
            </div>
            <div className={`prediction-change ${pred.predicted_change >= 0 ? 'positive' : 'negative'}`}>
              {pred.predicted_change >= 0 ? (
                <TrendingUp size={16} />
              ) : (
                <TrendingDown size={16} />
              )}
              <span>
                {pred.predicted_change >= 0 ? '+' : ''}{pred.predicted_change.toFixed(2)} 
                ({pred.predicted_change >= 0 ? '+' : ''}{pred.predicted_change_percent.toFixed(2)}%)
              </span>
            </div>
            <div className="prediction-details">
              <div className="prediction-sentiment">
                <span className="label">Sentiment:</span>
                <span className={`value sentiment-${pred.sentiment}`}>{pred.sentiment}</span>
              </div>
              <div className="prediction-recommendation">
                <Target size={14} />
                <span className={pred.recommendation.toLowerCase()}>{pred.recommendation}</span>
              </div>
            </div>
            {pred.support && pred.resistance && (
              <div className="prediction-levels">
                <div className="level support">
                  <span>Support: ${pred.support.toFixed(2)}</span>
                </div>
                <div className="level resistance">
                  <span>Résistance: ${pred.resistance.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
})

export default TomorrowPredictions
