import { useState, useEffect, memo } from 'react'
import { TrendingUp, TrendingDown, Star, Award } from 'lucide-react'
import { peaAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import LoadingSpinner from './LoadingSpinner'
import './PEAStocks.css'

const PEAStocks = memo(function PEAStocks({ onStockClick }) {
  const { peaStocks: wsPeaStocks } = useWebSocket()
  const [stocks, setStocks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (wsPeaStocks && wsPeaStocks.stocks) {
      setStocks(wsPeaStocks.stocks.slice(0, 10))
      setLoading(false)
    }
  }, [wsPeaStocks])

  useEffect(() => {
    if (!wsPeaStocks) {
      loadStocks()
    }
  }, [])

  const loadStocks = async () => {
    try {
      setLoading(true)
      const response = await peaAPI.getTopStocks(10)
      setStocks(response.data.stocks || [])
    } catch (err) {
      console.error('Erreur chargement PEA stocks:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!stocks || stocks.length === 0) {
    return (
      <div className="pea-empty">
        <p>Aucune donnée disponible</p>
      </div>
    )
  }

  return (
    <div className="pea-stocks">
      <div className="pea-grid">
        {stocks.map((stock, index) => (
          <div
            key={stock.fullSymbol}
            className="pea-card"
            onClick={() => onStockClick && onStockClick(stock.fullSymbol)}
          >
            <div className="pea-rank">
              {index < 3 && <Award size={16} className={`rank-${index + 1}`} />}
              <span>#{index + 1}</span>
            </div>
            <div className="pea-header">
              <div className="pea-symbol">{stock.symbol}</div>
              <div className={`pea-score score-${Math.floor(stock.score / 25)}`}>
                <Star size={14} />
                {stock.score}/100
              </div>
            </div>
            <div className="pea-name">{stock.name}</div>
            <div className="pea-price">€{stock.price.toFixed(2)}</div>
            <div className={`pea-change ${stock.change_percent >= 0 ? 'positive' : 'negative'}`}>
              {stock.change_percent >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              <span>
                {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}
                ({stock.change_percent >= 0 ? '+' : ''}{stock.change_percent.toFixed(2)}%)
              </span>
            </div>
            <div className="pea-details">
              {stock.dividend_yield && (
                <div className="pea-detail">
                  <span className="label">Dividende:</span>
                  <span className="value">{stock.dividend_yield}%</span>
                </div>
              )}
              {stock.pe_ratio && (
                <div className="pea-detail">
                  <span className="label">P/E:</span>
                  <span className="value">{stock.pe_ratio.toFixed(1)}</span>
                </div>
              )}
            </div>
            <div className="pea-recommendation">
              <span className={`rec ${stock.recommendation.toLowerCase().replace(' ', '-')}`}>
                {stock.recommendation}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

export default PEAStocks
