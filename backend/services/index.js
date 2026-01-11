/**
 * Point d'entrée pour tous les services
 */
import dataFetcher from './dataFetcher.js';
import logger from '../utils/logger.js';

/**
 * Initialiser tous les services
 */
export async function initializeServices() {
  try {
    await dataFetcher.initialize();
    logger.info('✅ Tous les services sont initialisés');
  } catch (error) {
    logger.error('❌ Erreur lors de l\'initialisation des services:', error);
    throw error;
  }
}

/**
 * Nettoyer tous les services
 */
export async function cleanupServices() {
  try {
    await dataFetcher.cleanup();
    logger.info('✅ Tous les services sont nettoyés');
  } catch (error) {
    logger.error('❌ Erreur lors du nettoyage des services:', error);
  }
}
