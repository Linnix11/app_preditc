import { memo } from 'react'
import { Activity } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import './LiveMarketWidget.css'

const LiveMarketWidget = memo(function LiveMarketWidget({ data }) {
  if (!data || !data.data || !data.data.quotes) {
    return (
      <div className="live-market-widget">
        <LoadingSpinner />
      </div>
    )
  }

  const quotes = Object.values(data.data.quotes).filter(q => !q.error)
  const indices = {
    '^GSPC': 'S&P 500',
    '^DJI': 'Dow Jones',
    '^IXIC': 'NASDAQ',
    '^FTSE': 'FTSE 100',
    '^FCHI': 'CAC 40'
  }

  return (
    <div className="live-market-widget">
      <div className="market-indices">
        {quotes.map((quote) => {
          const name = indices[quote.symbol] || quote.symbol
          const isPositive = quote.change >= 0
          
          return (
            <div key={quote.symbol} className="index-card">
              <div className="index-header">
                <span className="index-name">{name}</span>
                <Activity size={14} className="live-icon" />
              </div>
              <div className="index-price">${quote.price.toFixed(2)}</div>
              <div className={`index-change ${isPositive ? 'positive' : 'negative'}`}>
                {isPositive ? '+' : ''}{quote.change.toFixed(2)} ({isPositive ? '+' : ''}{quote.change_percent.toFixed(2)}%)
              </div>
            </div>
          )
        })}
      </div>
      {data.data.timestamp && (
        <div className="market-timestamp">
          Dernière mise à jour: {new Date(data.data.timestamp).toLocaleTimeString()}
        </div>
      )}
    </div>
  )
})

export default LiveMarketWidget
