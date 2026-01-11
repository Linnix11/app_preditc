/**
 * Routes pour l'analyse technique
 */
import express from 'express';
import dataFetcher from '../services/dataFetcher.js';
import { validateSymbol } from '../utils/validators.js';
import { DataFetchError } from '../utils/exceptions.js';
import logger from '../utils/logger.js';
import { calculateAllIndicators } from '../services/technicalAnalysis.js';

const router = express.Router();

/**
 * GET /api/analysis/:symbol
 * Obtenir l'analyse technique complète
 */
router.get('/:symbol', async (req, res, next) => {
  try {
    const symbol = validateSymbol(req.params.symbol);
    
    // Récupérer les données historiques
    const historicalData = await dataFetcher.getHistoricalData(symbol, '6mo', '1d');
    
    if (!historicalData.data || historicalData.data.length === 0) {
      return next(new DataFetchError(`Aucune donnée disponible pour ${symbol}`, symbol));
    }

    if (historicalData.data.length < 50) {
      return next(new DataFetchError(
        `Pas assez de données historiques pour ${symbol} (minimum 50 points requis)`,
        symbol
      ));
    }

    // Calculer les indicateurs techniques
    const rawIndicators = await calculateAllIndicators(historicalData.data);
    
    // Formater les indicateurs pour le frontend
    const lastIndex = historicalData.data.length - 1;
    const indicators = {
      rsi: {
        current: rawIndicators.rsi && rawIndicators.rsi.length > 0 ? rawIndicators.rsi[rawIndicators.rsi.length - 1] : null,
        values: rawIndicators.rsi || []
      },
      macd: {
        current: rawIndicators.macd && rawIndicators.macd.length > 0 ? rawIndicators.macd[rawIndicators.macd.length - 1] : null,
        signal: rawIndicators.macd_signal && rawIndicators.macd_signal.length > 0 ? rawIndicators.macd_signal[rawIndicators.macd_signal.length - 1] : null,
        histogram: rawIndicators.macd_histogram && rawIndicators.macd_histogram.length > 0 ? rawIndicators.macd_histogram[rawIndicators.macd_histogram.length - 1] : null,
        values: rawIndicators.macd || []
      },
      sma_20: {
        current: rawIndicators.sma_20 && rawIndicators.sma_20.length > 0 ? rawIndicators.sma_20[rawIndicators.sma_20.length - 1] : null,
        values: rawIndicators.sma_20 || []
      },
      sma_50: {
        current: rawIndicators.sma_50 && rawIndicators.sma_50.length > 0 ? rawIndicators.sma_50[rawIndicators.sma_50.length - 1] : null,
        values: rawIndicators.sma_50 || []
      },
      ema_12: {
        current: rawIndicators.ema_12 && rawIndicators.ema_12.length > 0 ? rawIndicators.ema_12[rawIndicators.ema_12.length - 1] : null,
        values: rawIndicators.ema_12 || []
      },
      ema_26: {
        current: rawIndicators.ema_26 && rawIndicators.ema_26.length > 0 ? rawIndicators.ema_26[rawIndicators.ema_26.length - 1] : null,
        values: rawIndicators.ema_26 || []
      },
      bb_upper: rawIndicators.bb_upper || [],
      bb_middle: rawIndicators.bb_middle || [],
      bb_lower: rawIndicators.bb_lower || [],
      support_resistance: rawIndicators.support_resistance || { resistance: null, support: null },
      volume_sma: rawIndicators.volume_sma || []
    };
    
    const result = {
      symbol: symbol.toUpperCase(),
      current_price: historicalData.data[lastIndex].close,
      timestamp: historicalData.timestamp,
      data_points: historicalData.data.length,
      indicators
    };

    res.json(result);
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('vide')) {
      return res.status(400).json({ error: error.message });
    }
    logger.error(`Erreur analyse technique ${req.params.symbol}:`, error);
    next(error);
  }
});

export default router;
