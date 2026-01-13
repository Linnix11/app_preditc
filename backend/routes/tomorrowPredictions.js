import express from 'express';
import { validateSymbol } from '../utils/validators.js';
import logger from '../utils/logger.js';
import { generateTomorrowPrediction, getTopTomorrowPredictions } from '../services/tomorrowPredictionService.js';

const router = express.Router();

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
