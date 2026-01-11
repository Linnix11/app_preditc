import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8000'

export function useWebSocket() {
  const [liveData, setLiveData] = useState(null)
  const [predictions, setPredictions] = useState(null)
  const [peaStocks, setPeaStocks] = useState(null)
  const [commodities, setCommodities] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef(null)

  useEffect(() => {
    // Créer la connexion Socket.io
    socketRef.current = io(WS_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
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

    socketRef.current.on('error', (error) => {
      console.error('WebSocket error:', error)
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
    isConnected 
  }
}
