import { useState, useEffect, useCallback, useMemo } from 'react'
import { Search, X } from 'lucide-react'
import { marketDataAPI } from '../services/api'
import { useCache } from '../hooks/useCache'
import { useDebounce } from '../hooks/useDebounce'
import './QuickSearch.css'

function QuickSearch({ onSymbolSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const { get, set } = useCache()
  const debouncedQuery = useDebounce(query, 300)

  // Symboles populaires pour suggestions rapides
  const popularSymbols = useMemo(() => [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' }
  ], [])

  const searchSymbols = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 1) {
      setResults([])
      return
    }

    // Vérifier le cache
    const cacheKey = `search_${searchQuery}`
    const cached = get(cacheKey)
    if (cached && Date.now() - cached.timestamp < 60000) {
      setResults(cached.results)
      return
    }

    setLoading(true)
    try {
      const response = await marketDataAPI.searchSymbol(searchQuery)
      const searchResults = response.data.results || []
      setResults(searchResults)
      
      // Mettre en cache
      set(cacheKey, { results: searchResults, timestamp: Date.now() })
    } catch (error) {
      console.error('Erreur recherche:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [get, set])

  // Recherche avec debounce
  useEffect(() => {
    if (debouncedQuery) {
      searchSymbols(debouncedQuery)
      setShowResults(true)
    } else {
      setResults([])
      setShowResults(false)
    }
  }, [debouncedQuery, searchSymbols])

  const handleSelect = (symbol) => {
    setQuery('')
    setShowResults(false)
    onSymbolSelect(symbol)
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    setShowResults(false)
  }

  return (
    <div className="quick-search">
      <div className="search-input-wrapper">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Rechercher un symbole (ex: AAPL, MSFT)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 1 && setShowResults(true)}
        />
        {query && (
          <button onClick={handleClear} className="clear-button">
            <X size={16} />
          </button>
        )}
        {loading && <div className="search-spinner"></div>}
      </div>

      {showResults && (
        <div className="search-results">
          {query.length === 0 && (
            <div className="popular-symbols">
              <div className="popular-header">Symboles populaires</div>
              {popularSymbols.map((item) => (
                <div
                  key={item.symbol}
                  className="search-result-item"
                  onClick={() => handleSelect(item.symbol)}
                >
                  <div className="result-symbol">{item.symbol}</div>
                  <div className="result-name">{item.name}</div>
                </div>
              ))}
            </div>
          )}
          {results.length > 0 && (
            <>
              {query.length > 0 && (
                <div className="results-header">Résultats de recherche</div>
              )}
              {results.map((result, index) => (
                <div
                  key={index}
                  className="search-result-item"
                  onClick={() => handleSelect(result.symbol)}
                >
                  <div className="result-symbol">{result.symbol}</div>
                  <div className="result-name">{result.name}</div>
                  {result.exchange && (
                    <div className="result-exchange">{result.exchange}</div>
                  )}
                </div>
              ))}
            </>
          )}
          {query.length > 0 && results.length === 0 && !loading && (
            <div className="no-results">Aucun résultat trouvé</div>
          )}
        </div>
      )}
    </div>
  )
}

export default QuickSearch
