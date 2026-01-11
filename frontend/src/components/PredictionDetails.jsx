import { AlertCircle, ExternalLink, TrendingUp, TrendingDown } from 'lucide-react'
import './PredictionDetails.css'

function PredictionDetails({ prediction }) {
  if (!prediction) return null

  const ensemble = prediction.prediction?.ensemble
  const confidence = prediction.confidence
  const isPositive = ensemble?.change_percent >= 0

  return (
    <div className="prediction-details card">
      <div className="card-header">
        <h3 className="card-title">Prédiction Détaillée</h3>
        <span className="prediction-timestamp-small">
          {new Date(prediction.timestamp).toLocaleString()}
        </span>
      </div>

      <div className="prediction-main">
        <div className="prediction-value-large">
          <div className="prediction-label">Prédiction (Ensemble)</div>
          <div className={`prediction-amount-large ${isPositive ? 'positive' : 'negative'}`}>
            ${ensemble?.price?.toFixed(2)}
            <span className="prediction-percent-large">
              ({isPositive ? '+' : ''}{ensemble?.change_percent?.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="prediction-models">
          <div className="model-item">
            <span>Régression Linéaire</span>
            <span>${prediction.prediction?.linear_regression?.price?.toFixed(2)}</span>
          </div>
          <div className="model-item">
            <span>Random Forest</span>
            <span>${prediction.prediction?.random_forest?.price?.toFixed(2)}</span>
          </div>
        </div>

        <div className="confidence-section">
          <div className="confidence-header">
            <span>Niveau de Confiance</span>
            <span className="confidence-score-large">{confidence?.score}%</span>
          </div>
          <div className="confidence-bar-large">
            <div
              className="confidence-fill-large"
              style={{ width: `${confidence?.score || 0}%` }}
            />
          </div>
          <div className="confidence-level">
            Niveau: <strong>{confidence?.level}</strong>
          </div>
        </div>

        {prediction.risk_factors && prediction.risk_factors.length > 0 && (
          <div className="risks-section">
            <h4>
              <AlertCircle size={18} />
              Facteurs de Risque ({prediction.risk_factors.length})
            </h4>
            <div className="risks-list">
              {prediction.risk_factors.map((risk, index) => (
                <div key={index} className="risk-item">
                  <span className={`risk-severity ${risk.severity}`}>{risk.severity}</span>
                  <div>
                    <div className="risk-type">{risk.type}</div>
                    <div className="risk-description">{risk.description}</div>
                    <div className="risk-impact">{risk.impact}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="methodology-section">
          <h4>Méthodologie</h4>
          <div className="methodology-content">
            <p><strong>Algorithme:</strong> {prediction.methodology?.algorithm}</p>
            <p><strong>Modèles utilisés:</strong> {prediction.methodology?.models_used?.join(', ')}</p>
            <p><strong>Indicateurs:</strong> {prediction.methodology?.indicators_used?.join(', ')}</p>
            <p><strong>Période d'entraînement:</strong> {prediction.methodology?.training_period}</p>
            <p><strong>Points de données:</strong> {prediction.methodology?.data_points}</p>
          </div>
        </div>

        {prediction.sources && (
          <div className="sources-section">
            <h4>Sources de Données</h4>
            <div className="sources-list">
              {Object.entries(prediction.sources).map(([key, source]) => (
                <div key={key} className="source-item">
                  <div className="source-name">{key.replace('_', ' ').toUpperCase()}</div>
                  <div className="source-details">
                    <span>Provider: {source.provider}</span>
                    {source.url && (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-link"
                      >
                        Voir la source <ExternalLink size={14} />
                      </a>
                    )}
                    {source.last_update && (
                      <span className="source-update">
                        Dernière mise à jour: {new Date(source.last_update).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {prediction.historical_accuracy && (
          <div className="accuracy-section">
            <h4>Précision Historique</h4>
            <div className="accuracy-stats">
              <div className="accuracy-item">
                <span>1 jour</span>
                <span>{prediction.historical_accuracy.accuracy_1d}%</span>
              </div>
              <div className="accuracy-item">
                <span>7 jours</span>
                <span>{prediction.historical_accuracy.accuracy_7d}%</span>
              </div>
              <div className="accuracy-item">
                <span>30 jours</span>
                <span>{prediction.historical_accuracy.accuracy_30d}%</span>
              </div>
            </div>
            <p className="accuracy-note">{prediction.historical_accuracy.note}</p>
          </div>
        )}

        {prediction.disclaimer && (
          <div className="disclaimer">
            <AlertCircle size={16} />
            <span>{prediction.disclaimer}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default PredictionDetails
