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
      {movers.map((mover, index) => {
        if (!mover || !mover.symbol) return null;

        const price = mover.price || 0;
        const change = mover.change || 0;
        const changePercent = mover.change_percent || 0;
        const displayName = mover.name && mover.name !== mover.symbol ? mover.name : null;

        return (
          <div
            key={`${mover.symbol}-${index}`}
            className="mover-item"
            onClick={() => onClick && onClick(mover.symbol)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick && onClick(mover.symbol);
              }
            }}
          >
            <div className="mover-rank">#{index + 1}</div>
            <div className="mover-info">
              <div className="mover-symbol">{mover.symbol}</div>
              {displayName && (
                <div className="mover-name" title={displayName}>{displayName}</div>
              )}
              <div className="mover-price">${price.toFixed(2)}</div>
            </div>
            <div className={`mover-change ${type === 'gainers' ? 'positive' : 'negative'}`}>
              {type === 'gainers' ? (
                <TrendingUp size={16} />
              ) : (
                <TrendingDown size={16} />
              )}
              <span>
                {change >= 0 ? '+' : ''}{change.toFixed(2)}
                ({change >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
              </span>
            </div>
            <ArrowRight size={16} className="mover-arrow" />
          </div>
        );
      })}
    </div>
  )
})

export default TopMovers
