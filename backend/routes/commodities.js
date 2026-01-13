import express from 'express';
import logger from '../utils/logger.js';
import { getCommodities, getCommoditiesByCategory } from '../services/commoditiesService.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit || '15', 10);
    const category = req.query.category;

    if (category === 'all' || !category) {
      const commodities = await getCommodities(limit);
      res.json(commodities);
    } else {
      const byCategory = await getCommoditiesByCategory();
      res.json(byCategory);
    }
  } catch (error) {
    logger.error('Erreur récupération commodities:', error);
    next(error);
  }
});

router.get('/by-category', async (req, res, next) => {
  try {
    const data = await getCommoditiesByCategory();
    res.json(data);
  } catch (error) {
    logger.error('Erreur récupération commodities par catégorie:', error);
    next(error);
  }
});

export default router;
