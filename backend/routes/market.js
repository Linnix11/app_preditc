/**
 * Routes pour les données de marché
 */
import express from 'express';
import dataFetcher from '../services/dataFetcher.js';
import { validateSymbol, validatePeriod, validateInterval, handleValidationErrors } from '../utils/validators.js';
import { ValidationError, DataFetchError } from '../utils/exceptions.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * GET /api/market/quote/:symbol
 * Obtenir une cotation en temps réel
 */
router.get('/quote/:symbol', async (req, res, next) => {
  try {
    const symbol = validateSymbol(req.params.symbol);
    const quote = await dataFetcher.getLiveQuote(symbol);
    res.json(quote);
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('vide')) {
      return res.status(400).json({ error: error.message });
    }
    logger.error(`Erreur récupération quote ${req.params.symbol}:`, error);
    next(new DataFetchError(`Impossible de récupérer la cotation pour ${req.params.symbol}`, req.params.symbol));
  }
});

/**
 * GET /api/market/quotes?symbols=AAPL,MSFT,GOOGL
 * Obtenir plusieurs cotations
 */
router.get('/quotes', async (req, res, next) => {
  try {
    const { symbols } = req.query;
    
    if (!symbols) {
      return res.status(400).json({ error: 'Paramètre symbols requis' });
    }

    const symbolList = symbols.split(',').map(s => validateSymbol(s.trim())).filter(Boolean);
    
    if (symbolList.length === 0) {
      return res.status(400).json({ error: 'Aucun symbole valide fourni' });
    }

    if (symbolList.length > 20) {
      return res.status(400).json({ error: 'Maximum 20 symboles autorisés par requête' });
    }

    const quotes = await dataFetcher.getMultipleQuotes(symbolList);
    res.json(quotes);
  } catch (error) {
    logger.error('Erreur récupération quotes:', error);
    next(error);
  }
});

/**
 * GET /api/market/historical/:symbol?period=1mo&interval=1d
 * Obtenir les données historiques
 */
router.get('/historical/:symbol', async (req, res, next) => {
  try {
    const symbol = validateSymbol(req.params.symbol);
    const period = validatePeriod(req.query.period || '1mo');
    const interval = validateInterval(req.query.interval || '1d');
    
    const data = await dataFetcher.getHistoricalData(symbol, period, interval);
    res.json(data);
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('vide')) {
      return res.status(400).json({ error: error.message });
    }
    logger.error(`Erreur récupération historique ${req.params.symbol}:`, error);
    next(new DataFetchError(`Impossible de récupérer les données historiques pour ${req.params.symbol}`, req.params.symbol));
  }
});

/**
 * GET /api/market/search?query=AAPL
 * Rechercher un symbole
 */
router.get('/search', async (req, res, next) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim().length < 1) {
      return res.status(400).json({ error: 'La requête de recherche ne peut pas être vide' });
    }

    if (query.length > 50) {
      return res.status(400).json({ error: 'La requête de recherche est trop longue (max 50 caractères)' });
    }

    const results = await dataFetcher.searchSymbol(query.trim());
    res.json({
      query,
      results,
      count: results.length
    });
  } catch (error) {
    logger.error(`Erreur recherche ${req.query.query}:`, error);
    next(error);
  }
});

export default router;
