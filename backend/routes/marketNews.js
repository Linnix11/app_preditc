/**
 * Routes pour les actualités de marché générales
 */
import express from 'express';
import logger from '../utils/logger.js';
import { getMarketNews } from '../services/marketNewsService.js';

const router = express.Router();

/**
 * GET /api/market-news
 * Obtenir les actualités de marché du jour
 */
router.get('/', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit || '20', 10);
    const news = await getMarketNews(limit);
    res.json(news);
  } catch (error) {
    logger.error('Erreur récupération market news:', error);
    next(error);
  }
});

export default router;
