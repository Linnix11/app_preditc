import { useState, useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8000'

export function useWebSocket() {
  const [liveData, setLiveData] = useState(null)
  const [predictions, setPredictions] = useState(null)
  const [peaStocks, setPeaStocks] = useState(null)
  const [commodities, setCommodities] = useState(null)
  const [topMovers, setTopMovers] = useState(null)
  const [marketNews, setMarketNews] = useState(null)
  const [symbolQuotes, setSymbolQuotes] = useState(new Map())
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef(null)

  const subscribeSymbol = useCallback((symbol) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('subscribe_symbol', { symbol })
    }
  }, [])

  const unsubscribeSymbol = useCallback((symbol) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('unsubscribe_symbol', { symbol })
    }
  }, [])

  useEffect(() => {
    socketRef.current = io(WS_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
      reconnectionDelayMax: 5000
    })

    socketRef.current.on('connect', () => {
      setIsConnected(true)
    })

    socketRef.current.on('disconnect', () => {
      setIsConnected(false)
    })

    socketRef.current.on('live_market_data', (data) => {
      setLiveData(data)
    })

    socketRef.current.on('tomorrow_predictions', (data) => {
      setPredictions(data)
    })

    socketRef.current.on('pea_stocks', (data) => {
      setPeaStocks(data)
    })

    socketRef.current.on('commodities', (data) => {
      setCommodities(data)
    })

    socketRef.current.on('top_movers', (data) => {
      setTopMovers(data)
    })

    socketRef.current.on('market_news', (data) => {
      setMarketNews(data)
    })

    socketRef.current.on('symbol_quote', ({ symbol, quote }) => {
      setSymbolQuotes(prev => {
        const newMap = new Map(prev)
        newMap.set(symbol, quote)
        return newMap
      })
    })

    socketRef.current.on('error', (error) => {
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  return {
    liveData,
    predictions,
    peaStocks,
    commodities,
    topMovers,
    marketNews,
    symbolQuotes,
    isConnected,
    subscribeSymbol,
    unsubscribeSymbol
  }
}
