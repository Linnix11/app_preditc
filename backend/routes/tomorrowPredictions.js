/**
 * Routes pour les prédictions du lendemain
 */
import express from 'express';
import { validateSymbol } from '../utils/validators.js';
import logger from '../utils/logger.js';
import { generateTomorrowPrediction, getTopTomorrowPredictions } from '../services/tomorrowPredictionService.js';

const router = express.Router();

/**
 * GET /api/tomorrow-predictions/top
 * Obtenir les meilleures prédictions pour le lendemain
 * IMPORTANT: Cette route doit être AVANT /:symbol pour éviter les conflits
 */
router.get('/top', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const predictions = await getTopTomorrowPredictions(limit);
    res.json(predictions);
  } catch (error) {
    logger.error('Erreur top prédictions lendemain:', error);
    next(error);
  }
});

/**
 * GET /api/tomorrow-predictions/:symbol
 * Obtenir une prédiction pour le lendemain pour un symbole
 */
router.get('/:symbol', async (req, res, next) => {
  try {
    const symbol = validateSymbol(req.params.symbol);
    const prediction = await generateTomorrowPrediction(symbol);
    res.json(prediction);
  } catch (error) {
    logger.error('Erreur prédiction lendemain:', error);
    next(error);
  }
});

export default router;
