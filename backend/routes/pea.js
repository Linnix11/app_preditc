/**
 * Routes pour les actions PEA
 */
import express from 'express';
import logger from '../utils/logger.js';
import { getTopPEAStocks } from '../services/peaService.js';

const router = express.Router();

/**
 * GET /api/pea/top
 * Obtenir les meilleures actions PEA pour investir
 */
router.get('/top', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit || '10', 10);
    const stocks = await getTopPEAStocks(limit);
    res.json(stocks);
  } catch (error) {
    logger.error('Erreur récupération PEA stocks:', error);
    next(error);
  }
});

export default router;
