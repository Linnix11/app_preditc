import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { marketDataAPI, predictionsAPI, analysisAPI, newsAPI } from '../services/api'
import PriceChart from './PriceChart'
import TechnicalIndicators from './TechnicalIndicators'
import PredictionDetails from './PredictionDetails'
import NewsList from './NewsList'
import './SymbolDetail.css'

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
    }, 5000) // Mise à jour toutes les 5 secondes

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
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="symbol-detail">
        <div className="container">
          <div className="error">
            <AlertTriangle size={20} />
            <span>{error}</span>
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
            <div>
              <h1>{symbol}</h1>
              {quote.source_url && (
                <a
                  href={quote.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-link"
                >
                  Source: {quote.source} <ExternalLink size={14} />
                </a>
              )}
            </div>
            <div className="quote-info">
              <div className="quote-price">${quote.price.toFixed(2)}</div>
              <div className={`quote-change ${quote.change >= 0 ? 'positive' : 'negative'}`}>
                {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)} ({quote.change >= 0 ? '+' : ''}{quote.change_percent.toFixed(2)}%)
              </div>
            </div>
          </div>
        )}

        <div className="detail-grid">
          <div className="detail-main">
            {historicalData && (
              <PriceChart data={historicalData} symbol={symbol} />
            )}

            {prediction && (
              <PredictionDetails prediction={prediction} />
            )}

            {analysis && (
              <TechnicalIndicators analysis={analysis} />
            )}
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

            {news.length > 0 && (
              <NewsList news={news} symbol={symbol} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SymbolDetail
