import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const marketDataAPI = {
  getQuote: (symbol) => api.get(`/api/market/quote/${symbol}`),
  getQuotes: (symbols) => api.get(`/api/market/quotes?symbols=${Array.isArray(symbols) ? symbols.join(',') : symbols}`),
  getHistorical: (symbol, period = '1mo', interval = '1d') => 
    api.get(`/api/market/historical/${symbol}?period=${period}&interval=${interval}`),
  searchSymbol: (query) => api.get(`/api/market/search?query=${encodeURIComponent(query)}`)
}

export const predictionsAPI = {
  getPrediction: (symbol, timeframe = '1d') => 
    api.get(`/api/predictions/${symbol}?timeframe=${timeframe}`),
  getBatchPredictions: (symbols, timeframe = '1d') => 
    api.get(`/api/predictions/batch/predictions?symbols=${Array.isArray(symbols) ? symbols.join(',') : symbols}&timeframe=${timeframe}`)
}

export const analysisAPI = {
  getTechnicalAnalysis: (symbol) => api.get(`/api/analysis/${symbol}`)
}

export const newsAPI = {
  getNews: (symbol, limit = 10) => api.get(`/api/news/${symbol}?limit=${limit}`)
}

export const marketNewsAPI = {
  getMarketNews: (limit = 20) => api.get(`/api/market-news?limit=${limit}`)
}

export const tomorrowPredictionsAPI = {
  getPrediction: (symbol) => api.get(`/api/tomorrow-predictions/${symbol}`),
  getTopPredictions: (limit = 10) => api.get(`/api/tomorrow-predictions/top?limit=${limit}`)
}

export const peaAPI = {
  getTopStocks: (limit = 10) => api.get(`/api/pea/top?limit=${limit}`)
}

export const commoditiesAPI = {
  getCommodities: (limit = 15) => api.get(`/api/commodities?limit=${limit}`),
  getByCategory: () => api.get(`/api/commodities/by-category`)
}

export default api
