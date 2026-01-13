import { useState, useEffect, memo } from 'react'
import { TrendingUp, TrendingDown, Package } from 'lucide-react'
import { commoditiesAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import LoadingSpinner from './LoadingSpinner'
import './Commodities.css'

const Commodities = memo(function Commodities() {
  const { commodities: wsCommodities } = useWebSocket()
  const [commodities, setCommodities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (wsCommodities && wsCommodities.commodities) {
      setCommodities(wsCommodities.commodities.slice(0, 15))
      setLoading(false)
    }
  }, [wsCommodities])

  useEffect(() => {
    if (!wsCommodities) {
      loadCommodities()
    }
  }, [])

  const loadCommodities = async () => {
    try {
      setLoading(true)
      const response = await commoditiesAPI.getCommodities(15)
      setCommodities(response.data.commodities || [])
    } catch (err) {
      console.error('Erreur chargement commodities:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!commodities || commodities.length === 0) {
    return (
      <div className="commodities-empty">
        <p>Aucune donnée disponible</p>
      </div>
    )
  }

  const groupedByCategory = commodities.reduce((acc, commodity) => {
    if (!acc[commodity.category]) {
      acc[commodity.category] = []
    }
    acc[commodity.category].push(commodity)
    return acc
  }, {})

  return (
    <div className="commodities">
      <div className="commodities-header">
        <Package size={20} />
        <span>Matières Premières</span>
      </div>
      <div className="commodities-categories">
        {Object.entries(groupedByCategory).map(([category, items]) => (
          <div key={category} className="commodity-category">
            <h3 className="category-title">{category}</h3>
            <div className="commodity-grid">
              {items.map((commodity) => (
                <div key={commodity.fullSymbol} className="commodity-card">
                  <div className="commodity-header">
                    <div className="commodity-name">{commodity.name}</div>
                    <div className={`commodity-change ${commodity.change_percent >= 0 ? 'positive' : 'negative'}`}>
                      {commodity.change_percent >= 0 ? (
                        <TrendingUp size={14} />
                      ) : (
                        <TrendingDown size={14} />
                      )}
                      <span>
                        {commodity.change_percent >= 0 ? '+' : ''}{commodity.change_percent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  <div className="commodity-price">${commodity.price.toFixed(2)}</div>
                  <div className="commodity-range">
                    <span className="low">L: ${commodity.low.toFixed(2)}</span>
                    <span className="high">H: ${commodity.high.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

export default Commodities
