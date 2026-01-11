import { memo } from 'react'
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import './TopMovers.css'

const TopMovers = memo(function TopMovers({ movers, type, loading, onClick }) {
  if (loading && (!movers || movers.length === 0)) {
    return <LoadingSpinner />
  }

  if (!movers || movers.length === 0) {
    return (
      <div className="top-movers-empty">
        <p>Aucune donnée disponible pour le moment</p>
      </div>
    )
  }

  return (
    <div className="top-movers">
      {movers.map((mover, index) => (
        <div
          key={mover.symbol}
          className="mover-item"
          onClick={() => onClick(mover.symbol)}
        >
          <div className="mover-rank">#{index + 1}</div>
          <div className="mover-info">
            <div className="mover-symbol">{mover.symbol}</div>
            <div className="mover-price">${mover.price.toFixed(2)}</div>
          </div>
          <div className={`mover-change ${type === 'gainers' ? 'positive' : 'negative'}`}>
            {type === 'gainers' ? (
              <TrendingUp size={16} />
            ) : (
              <TrendingDown size={16} />
            )}
            <span>
              {mover.change >= 0 ? '+' : ''}{mover.change.toFixed(2)} 
              ({mover.change >= 0 ? '+' : ''}{mover.change_percent.toFixed(2)}%)
            </span>
          </div>
          <ArrowRight size={16} className="mover-arrow" />
        </div>
      ))}
    </div>
  )
})

export default TopMovers
