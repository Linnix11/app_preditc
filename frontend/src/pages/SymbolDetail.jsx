import { useState, useEffect, Suspense, lazy } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { marketDataAPI, predictionsAPI, analysisAPI, newsAPI } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import LoadingSpinner from '../components/LoadingSpinner'

const PriceChart = lazy(() => import('../components/PriceChart'))
const PredictionDetails = lazy(() => import('../components/PredictionDetails'))
const TechnicalIndicators = lazy(() => import('../components/TechnicalIndicators'))
const NewsList = lazy(() => import('../components/NewsList'))

function SymbolDetail() {
  const { symbol } = useParams()
  const navigate = useNavigate()
  const { symbolQuotes, subscribeSymbol, unsubscribeSymbol, isConnected } = useWebSocket()
  const [quote, setQuote] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [news, setNews] = useState([])
  const [historicalData, setHistoricalData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (symbol) {
      subscribeSymbol(symbol)

      return () => {
        unsubscribeSymbol(symbol)
      }
    }
  }, [symbol, subscribeSymbol, unsubscribeSymbol])

  useEffect(() => {
    const realTimeQuote = symbolQuotes.get(symbol)
    if (realTimeQuote && realTimeQuote.price) {
      setQuote(realTimeQuote)
      setLoading(false)
      setError(null)
    }
  }, [symbolQuotes, symbol])

  useEffect(() => {
    if (symbol) {
      loadAllData()
    }
  }, [symbol])

  const loadAllData = async () => {
    try {
      setLoading(true)
      setError(null)

      const wsQuote = symbolQuotes.get(symbol)
      if (wsQuote) {
        setQuote(wsQuote)
      }

      const [quoteData, predictionData, analysisData, newsData, historicalData] = await Promise.allSettled([
        marketDataAPI.getQuote(symbol),
        predictionsAPI.getPrediction(symbol, '1d'),
        analysisAPI.getTechnicalAnalysis(symbol),
        newsAPI.getNews(symbol, 10),
        marketDataAPI.getHistorical(symbol, '1mo', '1d')
      ])

      if (wsQuote && wsQuote.price) {
        setQuote(wsQuote)
      } else if (quoteData.status === 'fulfilled') {
        const apiQuote = quoteData.value?.data || quoteData.value
        if (apiQuote && !apiQuote.error && apiQuote.price) {
          setQuote(apiQuote)
        } else if (!apiQuote || apiQuote.error) {
          setError('Symbole introuvable ou données indisponibles')
        }
      } else if (quoteData.status === 'rejected') {
        setTimeout(async () => {
          try {
            const retryResponse = await marketDataAPI.getQuote(symbol)
            const retryQuote = retryResponse?.data || retryResponse
            if (retryQuote && !retryQuote.error && retryQuote.price) {
              setQuote(retryQuote)
              setError(null)
            }
          } catch (err) {
            setError('Impossible de charger les données pour ce symbole. Vérifiez que le symbole est valide.')
          }
        }, 2000)
      }

      if (predictionData.status === 'fulfilled') {
        const pred = predictionData.value?.data || predictionData.value
        if (pred) setPrediction(pred)
      }

      if (analysisData.status === 'fulfilled') {
        const anal = analysisData.value?.data || analysisData.value
        if (anal) setAnalysis(anal)
      }

      if (newsData.status === 'fulfilled') {
        const newsResult = newsData.value?.data || newsData.value
        setNews(newsResult?.news || [])
      }

      if (historicalData.status === 'fulfilled') {
        const hist = historicalData.value?.data || historicalData.value
        if (hist) setHistoricalData(hist)
      }
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !quote && !error) {
    return (
      <div className="symbol-detail">
        <div className="container">
          <LoadingSpinner />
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

        <div className="symbol-header">
          <div className="symbol-info">
            <h1>{symbol}</h1>
            {quote?.name ? (
              <p className="symbol-name">{quote.name}</p>
            ) : (
              <p className="symbol-name">Chargement...</p>
            )}
            {quote?.source_url ? (
              <a
                href={quote.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-link"
              >
                Source: {quote.source || 'Yahoo Finance'}
              </a>
            ) : (
              <span className="source-link" style={{ opacity: 0.5 }}>
                Source: Yahoo Finance
              </span>
            )}
          </div>
          <div className="quote-info">
            {quote && quote.price ? (
              <>
                <div className="quote-price">${(quote.price || 0).toFixed(2)}</div>
                <div className={`quote-change ${(quote.change || 0) >= 0 ? 'positive' : 'negative'}`}>
                  {(quote.change || 0) >= 0 ? '+' : ''}{(quote.change || 0).toFixed(2)} ({(quote.change || 0) >= 0 ? '+' : ''}{(quote.change_percent || 0).toFixed(2)}%)
                </div>
                {quote.volume && (
                  <div className="quote-volume">
                    Volume: {(quote.volume / 1e6).toFixed(2)}M
                  </div>
                )}
              </>
            ) : (
              <div className="quote-loading">
                <LoadingSpinner />
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        <div className="detail-grid">
          <div className="detail-main">
            <Suspense fallback={<LoadingSpinner />}>
              {historicalData ? (
                <PriceChart data={historicalData} symbol={symbol} />
              ) : (
                <div className="card">
                  <div className="info-loading">
                    <LoadingSpinner />
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                      Chargement du graphique...
                    </p>
                  </div>
                </div>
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
            <div className="card">
              <h3>Informations</h3>
              {quote ? (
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
                  {quote.volume && (
                    <div className="info-item">
                      <span>Volume</span>
                      <span>{(quote.volume / 1e6).toFixed(2)}M</span>
                    </div>
                  )}
                  {!quote.market_cap && !quote.pe_ratio && !quote.dividend_yield && !quote.volume && (
                    <div className="info-item">
                      <span>Aucune information disponible</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="info-loading">
                  <LoadingSpinner />
                </div>
              )}
            </div>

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
