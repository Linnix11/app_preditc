import { useRef } from 'react'

const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

export function useCache() {
  const cacheRef = useRef(new Map())

  const get = (key) => {
    const cached = cacheRef.current.get(key)
    if (!cached) return null
    
    // Vérifier si c'est un objet avec timestamp ou directement les données
    const timestamp = cached.timestamp || (cached.data && cached.data.timestamp) || 0
    const data = cached.data || cached
    
    if (Date.now() - timestamp > CACHE_TTL) {
      cacheRef.current.delete(key)
      return null
    }
    
    return data
  }

  const set = (key, data) => {
    cacheRef.current.set(key, {
      data,
      timestamp: Date.now()
    })
    
    // Nettoyer le cache toutes les 10 minutes
    if (cacheRef.current.size > 100) {
      const now = Date.now()
      for (const [k, v] of cacheRef.current.entries()) {
        if (now - v.timestamp > CACHE_TTL) {
          cacheRef.current.delete(k)
        }
      }
    }
  }

  const clear = () => {
    cacheRef.current.clear()
  }

  return { get, set, clear }
}
