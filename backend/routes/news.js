/**
 * Routes pour les actualités financières
 */
import express from 'express';
import { validateSymbol, validateLimit } from '../utils/validators.js';
import logger from '../utils/logger.js';
import { getNews } from '../services/newsService.js';

const router = express.Router();

/**
 * GET /api/news/:symbol?limit=10
 * Obtenir les actualités pour un symbole
 */
router.get('/:symbol', async (req, res, next) => {
  try {
    const symbol = validateSymbol(req.params.symbol);
    const limit = validateLimit(req.query.limit || 10, 1, 50);
    
    const news = await getNews(symbol, limit);
    res.json(news);
  } catch (error) {
    if (error.message.includes('invalide') || error.message.includes('vide')) {
      return res.status(400).json({ error: error.message });
    }
    logger.error(`Erreur récupération news ${req.params.symbol}:`, error);
    next(error);
  }
});

export default router;
