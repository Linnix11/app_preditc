/**
 * Routes pour les prédictions boursières
 */
import express from 'express';
import { validateSymbol, validateTimeframe } from '../utils/validators.js';
import { ValidationError, PredictionError } from '../utils/exceptions.js';
import logger from '../utils/logger.js';
import { generatePrediction } from '../services/predictionService.js';

const router = express.Router();

/**
 * GET /api/predictions/:symbol?timeframe=1d
 * Obtenir une prédiction complète pour un symbole
 */
router.get('/:symbol', async (req, res, next) => {
  try {
    const symbol = validateSymbol(req.params.symbol);
    const timeframe = validateTimeframe(req.query.timeframe || '1d');
    
    const prediction = await generatePrediction(symbol, timeframe);
    res.json(prediction);
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('vide')) {
      return res.status(400).json({ error: error.message });
    }
    logger.error(`Erreur génération prédiction ${req.params.symbol}:`, error);
    next(new PredictionError(`Impossible de générer la prédiction pour ${req.params.symbol}`, req.params.symbol));
  }
});

/**
 * GET /api/predictions/batch/predictions?symbols=AAPL,MSFT&timeframe=1d
 * Obtenir des prédictions pour plusieurs symboles
 */
router.get('/batch/predictions', async (req, res, next) => {
  try {
    const { symbols, timeframe = '1d' } = req.query;
    
    if (!symbols) {
      return res.status(400).json({ error: 'Paramètre symbols requis' });
    }

    const symbolList = symbols.split(',').map(s => validateSymbol(s.trim())).filter(Boolean);
    
    if (symbolList.length === 0) {
      return res.status(400).json({ error: 'Aucun symbole valide fourni' });
    }

    if (symbolList.length > 10) {
      return res.status(400).json({ error: 'Maximum 10 symboles autorisés par requête' });
    }

    const validatedTimeframe = validateTimeframe(timeframe);
    
    const predictions = {};
    
    // Générer les prédictions en parallèle
    const promises = symbolList.map(async (symbol) => {
      try {
        return { symbol, data: await generatePrediction(symbol, validatedTimeframe) };
      } catch (error) {
        logger.error(`Erreur prédiction ${symbol}:`, error);
        return { symbol, error: error.message };
      }
    });

    const results = await Promise.all(promises);
    
    results.forEach(({ symbol, data, error }) => {
      if (error) {
        predictions[symbol] = { error, symbol };
      } else {
        predictions[symbol] = data;
      }
    });

    res.json({
      predictions,
      count: Object.values(predictions).filter(p => !p.error).length,
      timeframe: validatedTimeframe
    });
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('vide')) {
      return res.status(400).json({ error: error.message });
    }
    logger.error('Erreur batch predictions:', error);
    next(error);
  }
});

export default router;
