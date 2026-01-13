import { useState, useEffect, useMemo } from 'react'
import { tomorrowPredictionsAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import PredictionCard from './PredictionCard'
import LoadingSpinner from './LoadingSpinner'
import './PredictionHighlights.css'

function PredictionHighlights({ onSymbolClick }) {
  const { predictions: wsPredictions, symbolQuotes, subscribeSymbol, unsubscribeSymbol, isConnected } = useWebSocket()
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (wsPredictions && wsPredictions.predictions) {
      const symbols = wsPredictions.predictions.slice(0, 5).map(p => p.symbol)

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
      const updatedPredictions = wsPredictions.predictions.slice(0, 5).map(p => {
        const realTimeQuote = symbolQuotes.get(p.symbol)
        const currentPrice = realTimeQuote?.price || p.current_price

        const predictedChange = p.predicted_price - currentPrice
        const predictedChangePercent = currentPrice > 0 ? (predictedChange / currentPrice) * 100 : p.predicted_change_percent

        return {
          symbol: p.symbol,
          current_price: currentPrice,
          predicted_price: p.predicted_price,
          predicted_change: predictedChange,
          predicted_change_percent: predictedChangePercent,
          confidence: { score: p.confidence || 50 },
          prediction: {
            ensemble: {
              price: p.predicted_price,
              change_percent: predictedChangePercent
            }
          },
          sentiment: p.sentiment,
          recommendation: p.recommendation
        }
      })

      setPredictions(updatedPredictions)
      setLoading(false)
      setError(null)
    }
  }, [wsPredictions, symbolQuotes])

  useEffect(() => {
    if (!wsPredictions && loading) {
      loadPredictions()
    }
  }, [])

  const loadPredictions = async () => {
    try {
      setLoading(true)
      setError(null)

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
      } else {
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
