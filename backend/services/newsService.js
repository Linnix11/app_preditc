/**
 * Service pour récupérer les actualités financières
 */
import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();
import config from '../config.js';
import logger from '../utils/logger.js';
import { searchGoogleNews } from './googleService.js';

/**
 * Obtenir les actualités pour un symbole
 */
export async function getNews(symbol, limit = 10) {
  try {
    // Utiliser Google Custom Search API si disponible
    if (config.googleApiKey && config.googleCseId) {
      try {
        const googleNews = await searchGoogleNews(`${symbol} stock`, limit);
        return {
          symbol: symbol.toUpperCase(),
          news: googleNews.news || [],
          source: googleNews.source || 'Google Custom Search API',
          count: googleNews.count || 0,
          quota_info: googleNews.quota_info
        };
      } catch (error) {
        logger.warn(`Erreur Google News pour ${symbol}, fallback vers Yahoo:`, error);
        // Fallback vers Yahoo Finance
      }
    }

    // Fallback: Yahoo Finance
    return await getYahooNews(symbol, limit);
  } catch (error) {
    logger.error(`Erreur récupération news ${symbol}:`, error);
    throw error;
  }
}

/**
 * Récupérer les actualités via Yahoo Finance
 */
async function getYahooNews(symbol, limit) {
  try {
    const quote = await yahooFinance.quote(symbol);
    
    // Yahoo Finance ne fournit pas directement les news via l'API
    // On retourne une structure vide ou on pourrait utiliser une autre source
    return {
      symbol: symbol.toUpperCase(),
      news: [],
      source: 'Yahoo Finance',
      count: 0,
      note: 'Yahoo Finance API ne fournit pas directement les actualités. Utilisez Google Custom Search API pour les actualités.'
    };
  } catch (error) {
    logger.error(`Erreur Yahoo News pour ${symbol}:`, error);
    return {
      symbol: symbol.toUpperCase(),
      news: [],
      source: 'Yahoo Finance',
      count: 0,
      error: error.message
    };
  }
}
