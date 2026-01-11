import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, TrendingUp, TrendingDown, Star, Award, Euro, BarChart3, Filter, Activity } from 'lucide-react'
import { peaAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import LoadingSpinner from '../components/LoadingSpinner'
import './PEAPage.css'

function PEAPage() {
  const navigate = useNavigate()
  const { peaStocks: wsPeaStocks, isConnected } = useWebSocket()
  const [stocks, setStocks] = useState([])
  const [filteredStocks, setFilteredStocks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all') // all, recommended, high-dividend, low-pe

  useEffect(() => {
    loadStocks()
  }, [])

  // Mise à jour en temps réel via WebSocket
  useEffect(() => {
    if (wsPeaStocks && wsPeaStocks.stocks) {
      setStocks(wsPeaStocks.stocks)
      setLoading(false)
    }
  }, [wsPeaStocks])

  useEffect(() => {
    applyFilter()
  }, [filter, stocks])

  const loadStocks = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await peaAPI.getTopStocks(50)
      setStocks(response.data.stocks || [])
    } catch (err) {
      console.error('Erreur chargement PEA stocks:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const applyFilter = () => {
    let filtered = [...stocks]

    switch (filter) {
      case 'recommended':
        filtered = filtered.filter(s => 
          s.recommendation === 'Fortement Recommandé' || s.recommendation === 'Recommandé'
        )
        break
      case 'high-dividend':
        filtered = filtered.filter(s => s.dividend_yield && parseFloat(s.dividend_yield) > 3)
        break
      case 'low-pe':
        filtered = filtered.filter(s => s.pe_ratio && s.pe_ratio < 20)
        break
      default:
        break
    }

    // Trier par score
    filtered.sort((a, b) => b.score - a.score)
    setFilteredStocks(filtered)
  }

  if (loading) {
    return (
      <div className="pea-page-loading">
        <LoadingSpinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="pea-page-error">
        <p>Erreur: {error}</p>
        <button onClick={loadStocks}>Réessayer</button>
      </div>
    )
  }

  return (
    <div className="pea-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Briefcase size={32} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h1>Actions PEA</h1>
              {isConnected && (
                <div className="live-badge-page">
                  <Activity size={14} />
                  <span>LIVE</span>
                </div>
              )}
            </div>
            <p>Meilleures opportunités pour votre Plan d'Épargne en Actions</p>
          </div>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <div className="stat-value">{stocks.length}</div>
            <div className="stat-label">Actions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {stocks.filter(s => s.recommendation === 'Fortement Recommandé').length}
            </div>
            <div className="stat-label">Fortement Recommandé</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {stocks.filter(s => s.dividend_yield && parseFloat(s.dividend_yield) > 3).length}
            </div>
            <div className="stat-label">Dividende &gt; 3%</div>
          </div>
        </div>
      </div>

      <div className="page-filters">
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
            className={`filter-btn ${filter === 'recommended' ? 'active' : ''}`}
            onClick={() => setFilter('recommended')}
          >
            Recommandées
          </button>
          <button
            className={`filter-btn ${filter === 'high-dividend' ? 'active' : ''}`}
            onClick={() => setFilter('high-dividend')}
          >
            Dividende Élevé
          </button>
          <button
            className={`filter-btn ${filter === 'low-pe' ? 'active' : ''}`}
            onClick={() => setFilter('low-pe')}
          >
            P/E Faible
          </button>
        </div>
      </div>

      <div className="stocks-grid">
        {filteredStocks.map((stock, index) => (
          <div
            key={stock.fullSymbol}
            className="pea-stock-card"
            onClick={() => navigate(`/symbol/${stock.fullSymbol}`)}
          >
            <div className="stock-rank-section">
              {index < 3 && (
                <Award size={24} className={`rank-icon rank-${index + 1}`} />
              )}
              <div className="rank-number">#{index + 1}</div>
            </div>

            <div className="stock-main-info">
              <div className="stock-symbol-large">{stock.symbol}</div>
              <div className="stock-name">{stock.name}</div>
              <div className="stock-price-large">
                <Euro size={20} />
                {stock.price?.toFixed(2)}
              </div>
            </div>

            <div className="stock-score-section">
              <div className="score-header">
                <Star size={18} />
                <span>Score d'Investissement</span>
              </div>
              <div className={`score-value score-${Math.floor(stock.score / 25)}`}>
                {stock.score}/100
              </div>
              <div className="score-bar">
                <div
                  className="score-fill"
                  style={{ width: `${stock.score}%` }}
                />
              </div>
            </div>

            <div className="stock-performance">
              <div className={`performance-change ${stock.change_percent >= 0 ? 'positive' : 'negative'}`}>
                {stock.change_percent >= 0 ? (
                  <TrendingUp size={18} />
                ) : (
                  <TrendingDown size={18} />
                )}
                <span>
                  {stock.change >= 0 ? '+' : ''}{stock.change?.toFixed(2)} 
                  ({stock.change_percent >= 0 ? '+' : ''}{stock.change_percent?.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="stock-metrics">
              {stock.dividend_yield && (
                <div className="metric-item">
                  <span className="metric-label">Dividende</span>
                  <span className="metric-value highlight">{stock.dividend_yield}%</span>
                </div>
              )}
              {stock.pe_ratio && (
                <div className="metric-item">
                  <span className="metric-label">P/E Ratio</span>
                  <span className="metric-value">{stock.pe_ratio.toFixed(1)}</span>
                </div>
              )}
              {stock.market_cap && (
                <div className="metric-item">
                  <span className="metric-label">Market Cap</span>
                  <span className="metric-value">
                    {stock.market_cap > 1000000000 
                      ? `${(stock.market_cap / 1000000000).toFixed(1)}B`
                      : `${(stock.market_cap / 1000000).toFixed(1)}M`
                    }
                  </span>
                </div>
              )}
            </div>

            <div className="stock-recommendation-section">
              <span className={`recommendation-badge-large ${stock.recommendation.toLowerCase().replace(' ', '-')}`}>
                {stock.recommendation}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredStocks.length === 0 && (
        <div className="no-results">
          <p>Aucune action ne correspond aux filtres sélectionnés</p>
        </div>
      )}
    </div>
  )
}

export default PEAPage
