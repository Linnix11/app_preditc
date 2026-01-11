import { memo } from 'react'
import { ExternalLink, TrendingUp, AlertTriangle, Info } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner'
import './MarketNews.css'

const MarketNews = memo(function MarketNews({ news }) {
  if (!news || news.length === 0) {
    return (
      <div className="market-news-empty">
        <Info size={20} />
        <p>Chargement des actualités du marché...</p>
      </div>
    )
  }

  const getImpactIcon = (impact) => {
    if (impact >= 3) return <AlertTriangle size={16} className="impact-high" />
    if (impact >= 2) return <TrendingUp size={16} className="impact-medium" />
    return <Info size={16} className="impact-low" />
  }

  const getImpactLabel = (impact) => {
    if (impact >= 3) return 'Impact Élevé'
    if (impact >= 2) return 'Impact Moyen'
    return 'Impact Faible'
  }

  return (
    <div className="market-news">
      <div className="news-grid">
        {news.map((item, index) => (
          <div key={index} className="news-card">
            <div className="news-card-header">
              <div className="news-category">{item.category || 'Market News'}</div>
              {item.impact && (
                <div className={`news-impact impact-${item.impact >= 3 ? 'high' : item.impact >= 2 ? 'medium' : 'low'}`}>
                  {getImpactIcon(item.impact)}
                  <span>{getImpactLabel(item.impact)}</span>
                </div>
              )}
            </div>
            <h3 className="news-title">{item.title || item.snippet}</h3>
            {item.snippet && item.snippet !== item.title && (
              <p className="news-snippet">{item.snippet}</p>
            )}
            <div className="news-footer">
              <div className="news-source-info">
                {item.source && (
                  <div className="news-source-badge">
                    <span className="source-label">Source:</span>
                    {item.source_url && item.source_url !== '#' ? (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-name-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {item.source}
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="source-name">{item.source}</span>
                    )}
                  </div>
                )}
                {item.published && (
                  <span className="news-date">
                    {new Date(item.published).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                )}
              </div>
              {item.link && item.link !== '#' && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  Lire l'article <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
})

export default MarketNews
