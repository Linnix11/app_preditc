import { useState, useEffect } from 'react'
import { Package, TrendingUp, TrendingDown, Filter, BarChart3, Activity } from 'lucide-react'
import { commoditiesAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import LoadingSpinner from '../components/LoadingSpinner'
import './CommoditiesPage.css'

function CommoditiesPage() {
  const { commodities: wsCommodities, isConnected } = useWebSocket()
  const [commodities, setCommodities] = useState([])
  const [groupedCommodities, setGroupedCommodities] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [view, setView] = useState('grouped') // grouped, list
  const [filter, setFilter] = useState('all') // all, energy, metals, agriculture

  useEffect(() => {
    loadCommodities()
  }, [])

  // Mise à jour en temps réel via WebSocket
  useEffect(() => {
    if (wsCommodities && wsCommodities.commodities) {
      setCommodities(wsCommodities.commodities)
      
      // Grouper par catégorie
      const grouped = wsCommodities.commodities.reduce((acc, commodity) => {
        if (!acc[commodity.category]) {
          acc[commodity.category] = []
        }
        acc[commodity.category].push(commodity)
        return acc
      }, {})
      setGroupedCommodities(grouped)
      setLoading(false)
    }
  }, [wsCommodities])

  useEffect(() => {
    applyFilter()
  }, [filter, commodities])

  const loadCommodities = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await commoditiesAPI.getCommodities(50)
      setCommodities(response.data.commodities || [])
      
      // Grouper par catégorie
      const grouped = (response.data.commodities || []).reduce((acc, commodity) => {
        if (!acc[commodity.category]) {
          acc[commodity.category] = []
        }
        acc[commodity.category].push(commodity)
        return acc
      }, {})
      setGroupedCommodities(grouped)
    } catch (err) {
      console.error('Erreur chargement commodities:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const applyFilter = () => {
    // Le filtrage est géré par la vue groupée
  }

  if (loading) {
    return (
      <div className="commodities-page-loading">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="commodities-page-error">
        <p>Erreur: {error}</p>
        <button onClick={loadCommodities}>Réessayer</button>
      </div>
    )
  }

  const categories = Object.keys(groupedCommodities)
  const filteredCategories = filter === 'all' 
    ? categories 
    : categories.filter(cat => {
        if (filter === 'energy') return cat === 'Énergie'
        if (filter === 'metals') return cat.includes('Métaux')
        if (filter === 'agriculture') return cat === 'Agriculture'
        return true
      })

  return (
    <div className="commodities-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Package size={32} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h1>Matières Premières</h1>
              {isConnected && (
                <div className="live-badge-page">
                  <Activity size={14} />
                  <span>LIVE</span>
                </div>
              )}
            </div>
            <p>Suivi des commodities en temps réel</p>
          </div>
        </div>
        <div className="header-content">
          <div className="header-icon">
            <Package size={32} />
          </div>
          <div>
            <h1>Matières Premières</h1>
            <p>Suivi des commodities en temps réel</p>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <div className="stat-value">{commodities.length}</div>
            <div className="stat-label">Commodities</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{categories.length}</div>
            <div className="stat-label">Catégories</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {commodities.filter(c => c.change_percent > 0).length}
            </div>
            <div className="stat-label">En Hausse</div>
          </div>
        </div>
      </div>

      <div className="page-controls">
        <div className="filters">
          <Filter size={20} />
          <span>Filtres:</span>
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Toutes
          </button>
          <button
            className={`filter-btn ${filter === 'energy' ? 'active' : ''}`}
            onClick={() => setFilter('energy')}
          >
            Énergie
          </button>
          <button
            className={`filter-btn ${filter === 'metals' ? 'active' : ''}`}
            onClick={() => setFilter('metals')}
          >
            Métaux
          </button>
          <button
            className={`filter-btn ${filter === 'agriculture' ? 'active' : ''}`}
            onClick={() => setFilter('agriculture')}
          >
            Agriculture
          </button>
        </div>
        <div className="view-toggle">
          <button
            className={`view-btn ${view === 'grouped' ? 'active' : ''}`}
            onClick={() => setView('grouped')}
          >
            <BarChart3 size={18} />
            Groupé
          </button>
          <button
            className={`view-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            Liste
          </button>
        </div>
      </div>

      {view === 'grouped' ? (
        <div className="commodities-categories">
          {filteredCategories.map(category => (
            <div key={category} className="category-section">
              <h2 className="category-title">{category}</h2>
              <div className="commodities-grid">
                {groupedCommodities[category].map(commodity => (
                  <div key={commodity.fullSymbol} className="commodity-card-detailed">
                    <div className="commodity-header-detailed">
                      <div className="commodity-name-large">{commodity.name}</div>
                      <div className={`commodity-change-detailed ${commodity.change_percent >= 0 ? 'positive' : 'negative'}`}>
                        {commodity.change_percent >= 0 ? (
                          <TrendingUp size={20} />
                        ) : (
                          <TrendingDown size={20} />
                        )}
                        <span>
                          {commodity.change_percent >= 0 ? '+' : ''}{commodity.change_percent?.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <div className="commodity-price-detailed">
                      ${commodity.price?.toFixed(2)}
                    </div>
                    <div className="commodity-range-detailed">
                      <div className="range-item">
                        <span className="range-label">Low</span>
                        <span className="range-value low">${commodity.low?.toFixed(2)}</span>
                      </div>
                      <div className="range-item">
                        <span className="range-label">High</span>
                        <span className="range-value high">${commodity.high?.toFixed(2)}</span>
                      </div>
                    </div>
                    {commodity.volume > 0 && (
                      <div className="commodity-volume">
                        Volume: {commodity.volume.toLocaleString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="commodities-list">
          {commodities
            .filter(c => {
              if (filter === 'all') return true
              if (filter === 'energy') return c.category === 'Énergie'
              if (filter === 'metals') return c.category.includes('Métaux')
              if (filter === 'agriculture') return c.category === 'Agriculture'
              return true
            })
            .map(commodity => (
              <div key={commodity.fullSymbol} className="commodity-list-item">
                <div className="list-item-main">
                  <div className="list-item-name">{commodity.name}</div>
                  <div className="list-item-category">{commodity.category}</div>
                </div>
                <div className="list-item-price">${commodity.price?.toFixed(2)}</div>
                <div className={`list-item-change ${commodity.change_percent >= 0 ? 'positive' : 'negative'}`}>
                  {commodity.change_percent >= 0 ? (
                    <TrendingUp size={18} />
                  ) : (
                    <TrendingDown size={18} />
                  )}
                  <span>
                    {commodity.change_percent >= 0 ? '+' : ''}{commodity.change_percent?.toFixed(2)}%
                  </span>
                </div>
                <div className="list-item-range">
                  <span>L: ${commodity.low?.toFixed(2)}</span>
                  <span>H: ${commodity.high?.toFixed(2)}</span>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

export default CommoditiesPage
