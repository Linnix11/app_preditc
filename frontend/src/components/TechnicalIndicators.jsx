import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import './TechnicalIndicators.css'

function TechnicalIndicators({ analysis }) {
  if (!analysis || !analysis.indicators) {
    return (
      <div className="technical-indicators card">
        <div className="card-header">
          <h3 className="card-title">Indicateurs Techniques</h3>
        </div>
        <div className="indicators-empty">
          <p>Chargement des indicateurs...</p>
        </div>
      </div>
    )
  }

  const indicators = analysis.indicators

  const getRSIStatus = (rsi) => {
    if (!rsi) return { text: 'N/A', class: 'neutral' }
    if (rsi > 70) return { text: 'Sur-achat', class: 'overbought' }
    if (rsi < 30) return { text: 'Sur-vente', class: 'oversold' }
    return { text: 'Neutre', class: 'neutral' }
  }

  const getMACDStatus = (macd) => {
    if (!macd || macd === 0) return { text: 'Neutre', class: 'neutral', icon: <Minus size={16} /> }
    if (macd > 0) return { text: 'Hausier', class: 'bullish', icon: <TrendingUp size={16} /> }
    return { text: 'Baissier', class: 'bearish', icon: <TrendingDown size={16} /> }
  }

  const rsiStatus = getRSIStatus(indicators.rsi?.current)
  const macdStatus = getMACDStatus(indicators.macd?.current)

  return (
    <div className="technical-indicators card">
      <div className="card-header">
        <h3 className="card-title">Indicateurs Techniques</h3>
      </div>
      <div className="indicators-grid">
        {indicators.rsi?.current !== null && indicators.rsi?.current !== undefined && (
          <div className={`indicator-item ${rsiStatus.class}`}>
            <div className="indicator-label">RSI (14)</div>
            <div className="indicator-value">{indicators.rsi.current.toFixed(2)}</div>
            <div className={`indicator-status ${rsiStatus.class}`}>
              {rsiStatus.text}
            </div>
          </div>
        )}

        {indicators.macd?.current !== null && indicators.macd?.current !== undefined && (
          <div className={`indicator-item ${macdStatus.class}`}>
            <div className="indicator-label">MACD</div>
            <div className="indicator-value">{indicators.macd.current.toFixed(2)}</div>
            <div className={`indicator-status ${macdStatus.class}`}>
              {macdStatus.icon}
              {macdStatus.text}
            </div>
          </div>
        )}

        {indicators.sma_20?.current !== null && indicators.sma_20?.current !== undefined && (
          <div className="indicator-item">
            <div className="indicator-label">SMA (20)</div>
            <div className="indicator-value">${indicators.sma_20.current.toFixed(2)}</div>
            <div className="indicator-subtitle">Moyenne mobile 20 jours</div>
          </div>
        )}

        {indicators.sma_50?.current !== null && indicators.sma_50?.current !== undefined && (
          <div className="indicator-item">
            <div className="indicator-label">SMA (50)</div>
            <div className="indicator-value">${indicators.sma_50.current.toFixed(2)}</div>
            <div className="indicator-subtitle">Moyenne mobile 50 jours</div>
          </div>
        )}

        {indicators.support_resistance && (indicators.support_resistance.resistance || indicators.support_resistance.support) && (
          <div className="indicator-item full-width support-resistance">
            <div className="sr-levels">
              <div className="sr-item resistance">
                <span className="sr-label">Résistance</span>
                <span className="sr-value">${indicators.support_resistance.resistance?.toFixed(2) || 'N/A'}</span>
              </div>
              <div className="sr-item support">
                <span className="sr-label">Support</span>
                <span className="sr-value">${indicators.support_resistance.support?.toFixed(2) || 'N/A'}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TechnicalIndicators
