/**
 * Routes pour les services Google
 */
import express from 'express';
import { validateLimit } from '../utils/validators.js';
import logger from '../utils/logger.js';
import { getGoogleStatus, searchGoogleNews } from '../services/googleService.js';

const router = express.Router();

/**
 * GET /api/google/status
 * Obtenir le statut des APIs Google
 */
router.get('/status', async (req, res, next) => {
  try {
    const status = getGoogleStatus();
    res.json(status);
  } catch (error) {
    logger.error('Erreur récupération statut Google:', error);
    next(error);
  }
});

/**
 * GET /api/google/news?query=AAPL&limit=10
 * Rechercher des actualités via Google Custom Search
 */
router.get('/news', async (req, res, next) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim().length < 1) {
      return res.status(400).json({ error: 'La requête ne peut pas être vide' });
    }

    if (query.length > 100) {
      return res.status(400).json({ error: 'La requête est trop longue (max 100 caractères)' });
    }

    const limit = validateLimit(req.query.limit || 10, 1, 10);
    
    const result = await searchGoogleNews(query.trim(), limit);
    res.json(result);
  } catch (error) {
    logger.error('Erreur recherche Google News:', error);
    next(error);
  }
});

export default router;
