import dataFetcher from './dataFetcher.js';
import logger from '../utils/logger.js';

export async function initializeServices() {
  try {
    await dataFetcher.initialize();
    logger.info('✅ Tous les services sont initialisés');
  } catch (error) {
    logger.error('❌ Erreur lors de l\'initialisation des services:', error);
    throw error;
  }
}

export async function cleanupServices() {
  try {
    await dataFetcher.cleanup();
    logger.info('✅ Tous les services sont nettoyés');
  } catch (error) {
    logger.error('❌ Erreur lors du nettoyage des services:', error);
  }
}
