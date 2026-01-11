import { memo, useMemo } from 'react'
import { TrendingUp, TrendingDown, BarChart3, DollarSign } from 'lucide-react'
import './MarketSummary.css'

const MarketSummary = memo(function MarketSummary({ gainers, losers, liveData }) {
  const summary = useMemo(() => {
    const allMovers = [...(gainers || []), ...(losers || [])]
    
    if (allMovers.length === 0) return null

    const avgGain = gainers.length > 0
      ? gainers.reduce((sum, g) => sum + g.change_percent, 0) / gainers.length
      : 0
    
    const avgLoss = losers.length > 0
      ? losers.reduce((sum, l) => sum + Math.abs(l.change_percent), 0) / losers.length
      : 0

    const totalVolume = allMovers.reduce((sum, m) => sum + (m.volume || 0), 0)

    return {
      avgGain: avgGain.toFixed(2),
      avgLoss: avgLoss.toFixed(2),
      totalMovers: allMovers.length,
      totalVolume
    }
  }, [gainers, losers])

  if (!summary) {
    return null
  }

  return (
    <div className="market-summary">
      <div className="summary-card gainers-card">
        <div className="summary-icon">
          <TrendingUp size={24} />
        </div>
        <div className="summary-content">
          <div className="summary-label">Moyenne Gainers</div>
          <div className="summary-value positive">+{summary.avgGain}%</div>
          <div className="summary-count">{gainers?.length || 0} actions</div>
        </div>
      </div>

      <div className="summary-card losers-card">
        <div className="summary-icon">
          <TrendingDown size={24} />
        </div>
        <div className="summary-content">
          <div className="summary-label">Moyenne Losers</div>
          <div className="summary-value negative">-{summary.avgLoss}%</div>
          <div className="summary-count">{losers?.length || 0} actions</div>
        </div>
      </div>

      <div className="summary-card volume-card">
        <div className="summary-icon">
          <BarChart3 size={24} />
        </div>
        <div className="summary-content">
          <div className="summary-label">Total Movers</div>
          <div className="summary-value">{summary.totalMovers}</div>
          <div className="summary-count">Actions suivies</div>
        </div>
      </div>

      {liveData?.data?.count > 0 && (
        <div className="summary-card indices-card">
          <div className="summary-icon">
            <DollarSign size={24} />
          </div>
          <div className="summary-content">
            <div className="summary-label">Indices Actifs</div>
            <div className="summary-value">{liveData.data.count}</div>
            <div className="summary-count">En temps réel</div>
          </div>
        </div>
      )}
    </div>
  )
})

export default MarketSummary
