import { useState, useEffect, Suspense, lazy } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { marketDataAPI, predictionsAPI, analysisAPI, newsAPI } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

// Lazy loading des composants lourds
const PriceChart = lazy(() => import('../components/PriceChart'))
const PredictionDetails = lazy(() => import('../components/PredictionDetails'))
const TechnicalIndicators = lazy(() => import('../components/TechnicalIndicators'))
const NewsList = lazy(() => import('../components/NewsList'))

function SymbolDetail() {
  const { symbol } = useParams()
  const navigate = useNavigate()
  const [quote, setQuote] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [news, setNews] = useState([])
  const [historicalData, setHistoricalData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadAllData()
    const interval = setInterval(() => {
      loadQuote()
    }, 10000) // Mise à jour toutes les 10 secondes

    return () => clearInterval(interval)
  }, [symbol])

  const loadAllData = async () => {
    try {
      setLoading(true)
      setError(null)
      await Promise.all([
        loadQuote(),
        loadPrediction(),
        loadAnalysis(),
        loadNews(),
        loadHistorical()
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadQuote = async () => {
    try {
      const response = await marketDataAPI.getQuote(symbol)
      setQuote(response.data)
    } catch (err) {
      console.error('Erreur chargement quote:', err)
    }
  }

  const loadPrediction = async () => {
    try {
      const response = await predictionsAPI.getPrediction(symbol, '1d')
      setPrediction(response.data)
    } catch (err) {
      console.error('Erreur chargement prédiction:', err)
    }
  }

  const loadAnalysis = async () => {
    try {
      const response = await analysisAPI.getTechnicalAnalysis(symbol)
      setAnalysis(response.data)
    } catch (err) {
      console.error('Erreur chargement analyse:', err)
    }
  }

  const loadNews = async () => {
    try {
      const response = await newsAPI.getNews(symbol, 10)
      setNews(response.data.news || [])
    } catch (err) {
      console.error('Erreur chargement news:', err)
    }
  }

  const loadHistorical = async () => {
    try {
      const response = await marketDataAPI.getHistorical(symbol, '1mo', '1d')
      setHistoricalData(response.data)
    } catch (err) {
      console.error('Erreur chargement historique:', err)
    }
  }

  if (loading && !quote) {
    return (
      <div className="symbol-detail">
        <div className="container">
          <LoadingSpinner />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="symbol-detail">
        <div className="container">
          <div className="error-message">
            <p>{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="symbol-detail">
      <div className="container">
        <button onClick={() => navigate('/')} className="back-button">
          <ArrowLeft size={20} />
          Retour
        </button>

        {quote && (
          <div className="symbol-header">
            <div className="symbol-info">
              <h1>{symbol}</h1>
              {quote.name && (
                <p className="symbol-name">{quote.name}</p>
              )}
              {quote.source_url && (
                <a
                  href={quote.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                >
                  Source: {quote.source}
                </a>
              )}
            </div>
            <div className="quote-info">
              <div className="quote-price">${quote.price?.toFixed(2)}</div>
              <div className={`quote-change ${quote.change >= 0 ? 'positive' : 'negative'}`}>
                {quote.change >= 0 ? '+' : ''}{quote.change?.toFixed(2)} ({quote.change >= 0 ? '+' : ''}{quote.change_percent?.toFixed(2)}%)
              </div>
              {quote.volume && (
                <div className="quote-volume">
                  Volume: {(quote.volume / 1e6).toFixed(2)}M
                </div>
              )}
            </div>
          </div>
        )}

        <div className="detail-grid">
          <div className="detail-main">
            <Suspense fallback={<LoadingSpinner />}>
              {historicalData && (
                <PriceChart data={historicalData} symbol={symbol} />
              )}

              {prediction && (
                <PredictionDetails prediction={prediction} />
              )}

              {analysis && (
                <TechnicalIndicators analysis={analysis} />
              )}
            </Suspense>
          </div>

          <div className="detail-sidebar">
            {quote && (
              <div className="card">
                <h3>Informations</h3>
                <div className="info-list">
                  {quote.market_cap && (
                    <div className="info-item">
                      <span>Market Cap</span>
                      <span>${(quote.market_cap / 1e9).toFixed(2)}B</span>
                    </div>
                  )}
                  {quote.pe_ratio && (
                    <div className="info-item">
                      <span>P/E Ratio</span>
                      <span>{quote.pe_ratio.toFixed(2)}</span>
                    </div>
                  )}
                  {quote.dividend_yield && (
                    <div className="info-item">
                      <span>Dividend Yield</span>
                      <span>{(quote.dividend_yield * 100).toFixed(2)}%</span>
                    </div>
                  )}
                  <div className="info-item">
                    <span>Volume</span>
                    <span>{(quote.volume / 1e6).toFixed(2)}M</span>
                  </div>
                </div>
              </div>
            )}

            <Suspense fallback={<LoadingSpinner />}>
              {news.length > 0 && (
                <NewsList news={news} symbol={symbol} />
              )}
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SymbolDetail
