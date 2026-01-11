import { memo } from 'react'
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import './PredictionCard.css'

const PredictionCard = memo(function PredictionCard({ prediction, onClick }) {
  if (!prediction || prediction.error) {
    return null
  }

  const ensemble = prediction.prediction?.ensemble
  const confidence = prediction.confidence
  const isPositive = ensemble?.change_percent >= 0

  return (
    <div className="prediction-card" onClick={onClick}>
      <div className="prediction-header">
        <div>
          <h3 className="prediction-symbol">{prediction.symbol}</h3>
          <div className="prediction-price">${prediction.current_price?.toFixed(2)}</div>
        </div>
        {isPositive ? (
          <TrendingUp size={24} className="trend-icon positive" />
        ) : (
          <TrendingDown size={24} className="trend-icon negative" />
        )}
      </div>

      <div className="prediction-body">
        <div className="prediction-value">
          <div className="prediction-label">Prédiction</div>
          <div className={`prediction-amount ${isPositive ? 'positive' : 'negative'}`}>
            ${ensemble?.price?.toFixed(2)}
            <span className="prediction-percent">
              ({isPositive ? '+' : ''}{ensemble?.change_percent?.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="prediction-confidence">
          <div className="confidence-label">Confiance</div>
          <div className="confidence-bar">
            <div
              className="confidence-fill"
              style={{ width: `${confidence?.score || 0}%` }}
            />
          </div>
          <div className="confidence-score">{confidence?.score || 0}%</div>
        </div>

        {prediction.risk_factors && prediction.risk_factors.length > 0 && (
          <div className="prediction-risks">
            <AlertCircle size={16} />
            <span>{prediction.risk_factors.length} facteur(s) de risque</span>
          </div>
        )}
      </div>

      <div className="prediction-footer">
        <span className="prediction-timeframe">{prediction.timeframe}</span>
        <span className="prediction-timestamp">
          {new Date(prediction.timestamp).toLocaleTimeString()}
        </span>
      </div>
    </div>
  )
})

export default PredictionCard
