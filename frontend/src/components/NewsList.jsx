import { ExternalLink, Clock } from 'lucide-react'
import { format } from 'date-fns'
import './NewsList.css'

function NewsList({ news, symbol }) {
  if (!news || news.length === 0) {
    return (
      <div className="news-list card">
        <h3>Actualités</h3>
        <p className="no-news">Aucune actualité disponible pour {symbol}</p>
      </div>
    )
  }

  return (
    <div className="news-list card">
      <h3>Actualités - {symbol}</h3>
      <div className="news-items">
        {news.map((item, index) => (
          <div key={index} className="news-item">
            <h4 className="news-title">{item.title}</h4>
            {item.summary && (
              <p className="news-summary">{item.summary}</p>
            )}
            {item.snippet && (
              <p className="news-snippet">{item.snippet}</p>
            )}
            <div className="news-footer">
              {item.source && (
                <span className="news-source">{item.source}</span>
              )}
              {item.published && (
                <span className="news-date">
                  <Clock size={12} />
                  {format(new Date(item.published), 'dd MMM yyyy')}
                </span>
              )}
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="news-link"
                >
                  Lire <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NewsList
