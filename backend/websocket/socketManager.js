import logger from '../utils/logger.js';
import dataFetcher from '../services/dataFetcher.js';
import { getTopTomorrowPredictions } from '../services/tomorrowPredictionService.js';
import { getTopPEAStocks } from '../services/peaService.js';
import { getCommodities } from '../services/commoditiesService.js';
import { getMarketNews } from '../services/marketNewsService.js';
import config from '../config.js';

let liveDataInterval = null;
let predictionsInterval = null;
let listsInterval = null;
let topMoversInterval = null;
let newsInterval = null;
const subscribedSymbols = new Map();

export function setupWebSocket(io) {
  io.on('connection', (socket) => {
    logger.info(`Client WebSocket connecté: ${socket.id}`);

    sendLiveData(socket);
    sendPredictions(socket);
    sendLists(socket);
    sendTopMovers(socket);
    sendNews(socket);

    if (!liveDataInterval) {
      liveDataInterval = setInterval(async () => {
        try {
          const data = await dataFetcher.getLiveData();
          io.emit('live_market_data', data);
        } catch (error) {
          logger.error('Erreur envoi données live:', error);
        }
      }, config.updateInterval * 1000);
    }

    if (!predictionsInterval) {
      predictionsInterval = setInterval(async () => {
        try {
          const predictions = await getTopTomorrowPredictions(10);
          io.emit('tomorrow_predictions', predictions);
        } catch (error) {
          logger.error('Erreur envoi prédictions:', error);
        }
      }, 10000);
    }

    if (!listsInterval) {
      listsInterval = setInterval(async () => {
        try {
          const [peaStocks, commodities] = await Promise.allSettled([
            getTopPEAStocks(10),
            getCommodities(20)
          ]);

          if (peaStocks.status === 'fulfilled') {
            io.emit('pea_stocks', peaStocks.value);
          }

          if (commodities.status === 'fulfilled') {
            io.emit('commodities', commodities.value);
          }
        } catch (error) {
          logger.error('Erreur envoi listes:', error);
        }
      }, 15000);
    }

    if (!topMoversInterval) {
      topMoversInterval = setInterval(async () => {
        try {
          const topMovers = await getTopMovers();
          io.emit('top_movers', topMovers);
        } catch (error) {
          logger.error('Erreur envoi top movers:', error);
        }
      }, 5000);
    }

    if (!newsInterval) {
      newsInterval = setInterval(async () => {
        try {
          const news = await getMarketNews(20);
          io.emit('market_news', news);
        } catch (error) {
          logger.error('Erreur envoi news:', error);
        }
      }, 30000);
    }

    socket.on('subscribe_symbol', async (data) => {
      const symbol = data?.symbol?.toUpperCase();
      if (!symbol) return;

      logger.info(`Client ${socket.id} s'abonne à: ${symbol}`);

      if (!subscribedSymbols.has(symbol)) {
        subscribedSymbols.set(symbol, new Set());
      }
      subscribedSymbols.get(symbol).add(socket.id);

      try {
        const quote = await dataFetcher.getLiveQuote(symbol);
        socket.emit('symbol_quote', { symbol, quote });
      } catch (error) {
        logger.error(`Erreur récupération quote ${symbol}:`, error);
      }
    });

    socket.on('unsubscribe_symbol', (data) => {
      const symbol = data?.symbol?.toUpperCase();
      if (!symbol) return;

      logger.info(`Client ${socket.id} se désabonne de: ${symbol}`);

      if (subscribedSymbols.has(symbol)) {
        subscribedSymbols.get(symbol).delete(socket.id);
        if (subscribedSymbols.get(symbol).size === 0) {
          subscribedSymbols.delete(symbol);
        }
      }
    });

    socket.on('disconnect', () => {
      logger.info(`Client WebSocket déconnecté: ${socket.id}`);

      subscribedSymbols.forEach((socketIds, symbol) => {
        socketIds.delete(socket.id);
        if (socketIds.size === 0) {
          subscribedSymbols.delete(symbol);
        }
      });
    });
  });

  setInterval(async () => {
    if (subscribedSymbols.size === 0) return;

    for (const [symbol, socketIds] of subscribedSymbols.entries()) {
      if (socketIds.size === 0) continue;

      try {
        const quote = await dataFetcher.getLiveQuote(symbol);
        const socketIdsArray = Array.from(socketIds);

        socketIdsArray.forEach(socketId => {
          const socket = io.sockets.sockets.get(socketId);
          if (socket) {
            socket.emit('symbol_quote', { symbol, quote });
          }
        });
      } catch (error) {
        logger.error(`Erreur mise à jour quote ${symbol}:`, error);
      }
    }
  }, 2000);

  logger.info('WebSocket configuré');
}

async function sendLiveData(socket) {
  try {
    const data = await dataFetcher.getLiveData();
    socket.emit('live_market_data', data);
  } catch (error) {
    logger.error('Erreur envoi données live:', error);
    socket.emit('error', { message: 'Erreur lors de la récupération des données' });
  }
}

async function sendPredictions(socket) {
  try {
    const predictions = await getTopTomorrowPredictions(10);
    socket.emit('tomorrow_predictions', predictions);
  } catch (error) {
    logger.error('Erreur envoi prédictions:', error);
  }
}

async function sendLists(socket) {
  try {
    const [peaStocks, commodities] = await Promise.allSettled([
      getTopPEAStocks(10),
      getCommodities(20)
    ]);

    if (peaStocks.status === 'fulfilled') {
      socket.emit('pea_stocks', peaStocks.value);
    }

    if (commodities.status === 'fulfilled') {
      socket.emit('commodities', commodities.value);
    }
  } catch (error) {
    logger.error('Erreur envoi listes:', error);
  }
}

async function getTopMovers() {
  try {
    const popularStocks = [
      'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'ADBE', 'NFLX', 'CRM',
      'INTC', 'AMD', 'QCOM', 'AVGO', 'CSCO', 'ORCL', 'IBM', 'DELL', 'HPQ', 'HPE',
      'JPM', 'BAC', 'WFC', 'GS', 'MS', 'C', 'COF', 'AXP', 'V', 'MA', 'PYPL', 'SQ',
      'WMT', 'HD', 'TGT', 'NKE', 'SBUX', 'MCD', 'DIS', 'CMCSA',
      'JNJ', 'PFE', 'UNH', 'ABBV', 'MRK', 'TMO', 'ABT', 'DHR',
      'BA', 'CAT', 'GE', 'HON', 'MMM', 'RTX',
      'XOM', 'CVX', 'COP', 'SLB', 'EOG',
      'T', 'VZ', 'TMUS',
      'NEE', 'DUK', 'SO',
      'AMT', 'PLD', 'EQIX',
      'LIN', 'APD', 'SHW'
    ];

    const quotes = {};
    const batchSize = 30;

    for (let i = 0; i < popularStocks.length; i += batchSize) {
      const batch = popularStocks.slice(i, i + batchSize);
      try {
        const batchQuotes = await dataFetcher.getMultipleQuotes(batch);
        Object.assign(quotes, batchQuotes.quotes || {});
      } catch (error) {
        logger.warn(`Erreur batch ${i}-${i + batchSize}:`, error.message);
      }
    }

    const quotesArray = Object.values(quotes)
      .filter(q => {
        if (!q || q.error) return false;
        if (!q.symbol || q.symbol.startsWith('^')) return false;
        if (q.price === undefined || q.price === null || q.price <= 0) return false;
        return true;
      });

    if (quotesArray.length === 0) {
      logger.warn('Aucune quote valide trouvée pour top movers');
      return {
        gainers: [],
        losers: [],
        timestamp: new Date().toISOString(),
        total_symbols: 0
      };
    }

    const sorted = [...quotesArray].sort((a, b) => {
      const aChange = a.change_percent || 0;
      const bChange = b.change_percent || 0;
      return bChange - aChange;
    });

    const gainers = sorted
      .filter(q => (q.change_percent || 0) > 0)
      .slice(0, 10)
      .map(q => ({
        symbol: q.symbol,
        name: q.name || q.symbol,
        price: parseFloat(q.price) || 0,
        change: parseFloat(q.change) || 0,
        change_percent: parseFloat(q.change_percent) || 0,
        volume: q.volume || 0,
        high: q.high || q.price,
        low: q.low || q.price
      }));

    const negativeQuotes = sorted.filter(q => {
      const change = q.change_percent || 0;
      return change < 0;
    });

    let losers = [];
    if (negativeQuotes.length > 0) {
      losers = negativeQuotes
        .sort((a, b) => {
          const aChange = a.change_percent || 0;
          const bChange = b.change_percent || 0;
          return aChange - bChange;
        })
        .slice(0, 10)
        .map(q => ({
          symbol: q.symbol,
          name: q.name || q.symbol,
          price: parseFloat(q.price) || 0,
          change: parseFloat(q.change) || 0,
          change_percent: parseFloat(q.change_percent) || 0,
          volume: q.volume || 0,
          high: q.high || q.price,
          low: q.low || q.price
        }));

      logger.info(`Losers trouvés: ${losers.length} sur ${negativeQuotes.length} actions en baisse`);
    } else {
      logger.info('Aucun loser trouvé - tous les symboles suivis sont en hausse ou stables aujourd\'hui');
    }

    logger.info(`Top movers: ${gainers.length} gainers, ${losers.length} losers sur ${quotesArray.length} actions`);

    return {
      gainers,
      losers,
      timestamp: new Date().toISOString(),
      total_symbols: quotesArray.length
    };
  } catch (error) {
    logger.error('Erreur récupération top movers:', error);
    return {
      gainers: [],
      losers: [],
      timestamp: new Date().toISOString(),
      error: error.message
    };
  }
}

async function sendTopMovers(socket) {
  try {
    const topMovers = await getTopMovers();
    socket.emit('top_movers', topMovers);
  } catch (error) {
    logger.error('Erreur envoi top movers:', error);
  }
}

async function sendNews(socket) {
  try {
    const news = await getMarketNews(20);
    socket.emit('market_news', news);
  } catch (error) {
    logger.error('Erreur envoi news:', error);
  }
}
