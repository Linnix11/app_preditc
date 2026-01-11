const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/live'

class WebSocketService {
  constructor() {
    this.socket = null
    this.listeners = new Map()
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectTimeout = null
  }

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return
    }

    try {
      this.socket = new WebSocket(WS_URL)

      this.socket.onopen = () => {
        console.log('WebSocket connecté')
        this.reconnectAttempts = 0
        this.emit('status', { connected: true })
      }

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.emit('data', data)
        } catch (e) {
          console.error('Erreur parsing message WebSocket:', e)
        }
      }

      this.socket.onerror = (error) => {
        console.error('Erreur WebSocket:', error)
        this.emit('status', { connected: false, error: 'Erreur de connexion' })
      }

      this.socket.onclose = () => {
        console.log('WebSocket déconnecté')
        this.emit('status', { connected: false })
        this.attemptReconnect()
      }
    } catch (error) {
      console.error('Erreur création WebSocket:', error)
      this.attemptReconnect()
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.emit('status', { connected: false, error: 'Impossible de se connecter' })
      return
    }

    this.reconnectAttempts++
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000)
    
    this.reconnectTimeout = setTimeout(() => {
      console.log(`Tentative de reconnexion ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)
      this.connect()
    }, delay)
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }
    if (this.socket) {
      this.socket.close()
      this.socket = null
    }
    this.listeners.clear()
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data))
    }
  }
}

export default new WebSocketService()
