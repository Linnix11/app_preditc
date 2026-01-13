import YahooFinance from 'yahoo-finance2';
import axios from 'axios';
import logger from '../utils/logger.js';
import config from '../config.js';

const yahooFinance = new YahooFinance();

class DataFetcher {
  constructor() {
    this.cache = new Map();
    this.cacheTtl = config.cacheTtl * 1000;
    this.httpClient = axios.create({
      timeout: config.httpTimeout
    });
    this.healthStatus = true;
  }

  async initialize() {
    logger.info('DataFetcher initialisé');
  }

  async cleanup() {
    this.cache.clear();
    logger.info('DataFetcher nettoyé');
  }

  async checkHealth() {
    return {
      status: this.healthStatus ? 'healthy' : 'unhealthy',
      cache_size: this.cache.size,
      http_client: 'active'
    };
  }

  async getLiveQuote(symbol) {
    try {
      const cacheKey = `quote_${symbol}`;
      const cached = this.cache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < this.cacheTtl) {
        return cached.data;
      }

      const quote = await yahooFinance.quote(symbol);

      if (!quote || (!quote.regularMarketPrice && !quote.price)) {
        throw new Error(`Aucune donnée pour ${symbol}`);
      }

      const currentPrice = quote.regularMarketPrice || quote.price || 0;
      const previousClose = quote.regularMarketPreviousClose || quote.previousClose || currentPrice;
      const change = currentPrice - previousClose;
      const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

      const result = {
        symbol: symbol.toUpperCase(),
        name: quote.longName || quote.shortName || quote.displayName || symbol.toUpperCase(),
        price: parseFloat(currentPrice.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        change_percent: parseFloat(changePercent.toFixed(2)),
        volume: quote.regularMarketVolume || quote.volume || 0,
        high: quote.regularMarketDayHigh || quote.dayHigh || currentPrice,
        low: quote.regularMarketDayLow || quote.dayLow || currentPrice,
        open: quote.regularMarketOpen || quote.open || currentPrice,
        previous_close: parseFloat(previousClose.toFixed(2)),
        timestamp: new Date().toISOString(),
        source: 'Yahoo Finance',
        source_url: `https://finance.yahoo.com/quote/${symbol}`,
        market_cap: quote.marketCap || null,
        pe_ratio: quote.trailingPE || null,
        dividend_yield: quote.dividendYield || null
      };

      this.cache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      });

      return result;
    } catch (error) {
      logger.error(`Erreur récupération quote ${symbol}:`, error);
      throw error;
    }
  }

  async getHistoricalData(symbol, period = '1mo', interval = '1d') {
    try {
      const cacheKey = `historical_${symbol}_${period}_${interval}`;
      const cached = this.cache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < this.cacheTtl) {
        return cached.data;
      }

      const queryOptions = {
        period1: this._getPeriodStart(period),
        period2: Math.floor(Date.now() / 1000),
        interval: interval
      };

      const result = await yahooFinance.historical(symbol, queryOptions);

      if (!result || result.length === 0) {
        throw new Error(`Aucune donnée historique pour ${symbol}`);
      }

      const data = result.map(item => ({
        timestamp: item.date instanceof Date ? item.date.toISOString() : new Date(item.date).toISOString(),
        open: item.open || 0,
        high: item.high || 0,
        low: item.low || 0,
        close: item.close || 0,
        volume: item.volume || 0
      }));

      const response = {
        symbol: symbol.toUpperCase(),
        period,
        interval,
        data,
        count: data.length,
        source: 'Yahoo Finance',
        source_url: `https://finance.yahoo.com/quote/${symbol}/history`,
        timestamp: new Date().toISOString()
      };

      this.cache.set(cacheKey, {
        data: response,
        timestamp: Date.now()
      });

      return response;
    } catch (error) {
      logger.error(`Erreur récupération historique ${symbol}:`, error);
      throw error;
    }
  }

  async getMultipleQuotes(symbols) {
    try {
      const quotes = {};

      const symbolsToFetch = symbols.slice(0, 30);

      const promises = symbolsToFetch.map(async (symbol) => {
        try {
          const quote = await Promise.race([
            this.getLiveQuote(symbol),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Timeout')), 10000)
            )
          ]);
          return { symbol, data: quote };
        } catch (error) {
          logger.warn(`Erreur pour ${symbol}:`, error.message);
          return { symbol, error: error.message };
        }
      });

      const results = await Promise.all(promises);

      results.forEach(({ symbol, data, error }) => {
        if (error) {
          quotes[symbol] = { error, symbol };
        } else {
          quotes[symbol] = data;
        }
      });

      return {
        quotes,
        timestamp: new Date().toISOString(),
        count: Object.values(quotes).filter(q => !q.error).length
      };
    } catch (error) {
      logger.error('Erreur récupération quotes multiples:', error);
      return {
        quotes: {},
        timestamp: new Date().toISOString(),
        count: 0,
        error: error.message
      };
    }
  }

  async getLiveData() {
    const majorIndices = ['^GSPC', '^DJI', '^IXIC', '^FTSE', '^FCHI'];

    try {
      const quotes = await this.getMultipleQuotes(majorIndices);
      return {
        type: 'live_market_data',
        data: quotes,
        status: 'connected'
      };
    } catch (error) {
      logger.error('Erreur données live:', error);
      return {
        type: 'live_market_data',
        data: {},
        status: 'error',
        error: error.message
      };
    }
  }

  async searchSymbol(query) {
    try {
      const searchResults = await yahooFinance.search(query);

      if (!searchResults || searchResults.length === 0) {
        return [];
      }

      return searchResults.slice(0, 10).map(item => ({
        symbol: item.symbol || '',
        name: item.shortname || item.longname || item.name || '',
        exchange: item.exchDisp || item.exchange || '',
        sector: item.sector || '',
        industry: item.industry || ''
      }));
    } catch (error) {
      logger.error(`Erreur recherche ${query}:`, error);
      return [];
    }
  }

  _getPeriodStart(period) {
    const now = new Date();
    const periods = {
      '1d': 1,
      '5d': 5,
      '1mo': 30,
      '3mo': 90,
      '6mo': 180,
      '1y': 365,
      '2y': 730,
      '5y': 1825,
      '10y': 3650
    };

    const days = periods[period] || 30;
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - days);

    return Math.floor(startDate.getTime() / 1000);
  }
}

const dataFetcher = new DataFetcher();

export default dataFetcher;
export const checkHealth = () => dataFetcher.checkHealth();
