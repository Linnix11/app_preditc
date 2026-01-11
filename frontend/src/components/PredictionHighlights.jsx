import { useState, useEffect, useMemo, useCallback } from 'react'
import { tomorrowPredictionsAPI } from '../services/api'
import { useCache } from '../hooks/useCache'
import PredictionCard from './PredictionCard'
import LoadingSpinner from './LoadingSpinner'
import './PredictionHighlights.css'

function PredictionHighlights({ onSymbolClick }) {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { get, set } = useCache()

  const loadPredictions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Vérifier le cache
      const cacheKey = 'predictions_highlights'
      const cached = get(cacheKey)
      if (cached && cached.data && Date.now() - cached.timestamp < 300000) {
        setPredictions(cached.data)
        setLoading(false)
        return
      }

      // Utiliser les prédictions du lendemain (plus rapides et fiables)
      const response = await tomorrowPredictionsAPI.getTopPredictions(5)
      const preds = (response.data?.predictions || []).map(p => ({
        symbol: p.symbol,
        current_price: p.current_price,
        predicted_price: p.predicted_price,
        predicted_change: p.predicted_change,
        predicted_change_percent: p.predicted_change_percent,
        confidence: { score: p.confidence || 50 },
        prediction: {
          ensemble: {
            price: p.predicted_price,
            change_percent: p.predicted_change_percent
          }
        },
        sentiment: p.sentiment,
        recommendation: p.recommendation
      }))

      if (preds.length > 0) {
        setPredictions(preds)
        set(cacheKey, { data: preds, timestamp: Date.now() })
      } else {
        setError('Aucune prédiction disponible pour le moment')
      }
    } catch (err) {
      console.error('Erreur chargement prédictions:', err)
      setError(err.response?.data?.error || err.message || 'Erreur lors du chargement des prédictions')
    } finally {
      setLoading(false)
    }
  }, [get, set])

  useEffect(() => {
    loadPredictions()
    // Rafraîchir toutes les 5 minutes
    const interval = setInterval(loadPredictions, 300000)
    return () => clearInterval(interval)
  }, [loadPredictions])

  if (loading) {
    return <LoadingSpinner />
  }

  if (error && predictions.length === 0) {
    return (
      <div className="no-predictions">
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="prediction-highlights">
      {predictions.length === 0 ? (
        <div className="no-predictions">
          <p>Aucune prédiction disponible pour le moment</p>
        </div>
      ) : (
        <div className="predictions-grid">
          {predictions.map((prediction) => (
            <PredictionCard
              key={prediction.symbol}
              prediction={prediction}
              onClick={() => onSymbolClick(prediction.symbol)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default PredictionHighlights
