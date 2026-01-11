/**
 * Services d'intégration Google APIs
 */
import { google } from 'googleapis';
import axios from 'axios';
import config from '../config.js';
import logger from '../utils/logger.js';

/**
 * Obtenir le statut des APIs Google
 */
export function getGoogleStatus() {
  return {
    custom_search: {
      available: !!(config.googleApiKey && config.googleCseId),
      quota: '100 requêtes/jour (gratuit)',
      configured: !!(config.googleApiKey && config.googleCseId)
    },
    trends: {
      available: false,
      note: 'Pas d\'API officielle gratuite. Utilisez pytrends ou alternatives.'
    },
    sheets: {
      available: !!config.googleApiKey,
      note: 'Nécessite OAuth2 complet'
    },
    finance: {
      available: false,
      note: 'Google Finance API n\'est plus disponible publiquement. Utilisez Yahoo Finance ou Alpha Vantage.'
    }
  };
}

/**
 * Rechercher des actualités financières via Google Custom Search API
 */
export async function searchGoogleNews(query, limit = 10) {
  if (!config.googleApiKey || !config.googleCseId) {
    return {
      news: [],
      source: 'not_configured',
      note: 'Google Custom Search API non configurée. Utilisez Yahoo Finance à la place.'
    };
  }

  try {
    const url = 'https://www.googleapis.com/customsearch/v1';
    const params = {
      key: config.googleApiKey,
      cx: config.googleCseId,
      q: `${query} finance stock news`,
      num: Math.min(limit, 10), // Max 10 par requête
      safe: 'active'
    };

    const response = await axios.get(url, { params, timeout: config.httpTimeout });
    
    const newsItems = (response.data.items || []).slice(0, limit).map(item => ({
      title: item.title || '',
      snippet: item.snippet || '',
      link: item.link || '',
      source: item.displayLink || '',
      published: new Date().toISOString() // Google CSE ne fournit pas toujours la date
    }));

    return {
      news: newsItems,
      source: 'Google Custom Search API',
      count: newsItems.length,
      quota_info: '100 requêtes/jour gratuites'
    };
  } catch (error) {
    logger.error('Erreur Google Custom Search:', error);
    return {
      news: [],
      source: 'error',
      error: error.message
    };
  }
}
