/**
 * Gestionnaire WebSocket avec Socket.io
 */
import logger from '../utils/logger.js';
import dataFetcher from '../services/dataFetcher.js';
import { getTopTomorrowPredictions } from '../services/tomorrowPredictionService.js';
import { getTopPEAStocks } from '../services/peaService.js';
import { getCommodities } from '../services/commoditiesService.js';
import config from '../config.js';

let liveDataInterval = null;
let predictionsInterval = null;
let listsInterval = null;

/**
 * Configurer le WebSocket
 */
export function setupWebSocket(io) {
  io.on('connection', (socket) => {
    logger.info(`Client WebSocket connecté: ${socket.id}`);
    
    // Envoyer les données initiales
    sendLiveData(socket);
    sendPredictions(socket);
    sendLists(socket);
    
    // Envoyer les données de marché périodiquement (toutes les secondes)
    if (!liveDataInterval) {
      liveDataInterval = setInterval(async () => {
        try {
          const data = await dataFetcher.getLiveData();
          io.emit('live_market_data', data);
        } catch (error) {
          logger.error('Erreur envoi données live:', error);
        }
      }, config.updateInterval * 1000);
    }
    
    // Envoyer les prédictions périodiquement (toutes les 30 secondes)
    if (!predictionsInterval) {
      predictionsInterval = setInterval(async () => {
        try {
          const predictions = await getTopTomorrowPredictions(10);
          io.emit('tomorrow_predictions', predictions);
        } catch (error) {
          logger.error('Erreur envoi prédictions:', error);
        }
      }, 30000); // 30 secondes
    }
    
    // Envoyer les listes (PEA, commodities) périodiquement (toutes les 60 secondes)
    if (!listsInterval) {
      listsInterval = setInterval(async () => {
        try {
          const [peaStocks, commodities] = await Promise.allSettled([
            getTopPEAStocks(10),
            getCommodities(20)
          ]);
          
          if (peaStocks.status === 'fulfilled') {
            io.emit('pea_stocks', peaStocks.value);
          }
          
          if (commodities.status === 'fulfilled') {
            io.emit('commodities', commodities.value);
          }
        } catch (error) {
          logger.error('Erreur envoi listes:', error);
        }
      }, 60000); // 60 secondes
    }
    
    socket.on('disconnect', () => {
      logger.info(`Client WebSocket déconnecté: ${socket.id}`);
    });
    
    socket.on('subscribe', (data) => {
      logger.info(`Client ${socket.id} s'abonne à: ${data.symbol}`);
      // Implémenter la logique d'abonnement si nécessaire
    });
    
    socket.on('unsubscribe', (data) => {
      logger.info(`Client ${socket.id} se désabonne de: ${data.symbol}`);
      // Implémenter la logique de désabonnement si nécessaire
    });
  });
  
  logger.info('WebSocket configuré');
}

/**
 * Envoyer les données en direct à un client
 */
async function sendLiveData(socket) {
  try {
    const data = await dataFetcher.getLiveData();
    socket.emit('live_market_data', data);
  } catch (error) {
    logger.error('Erreur envoi données live:', error);
    socket.emit('error', { message: 'Erreur lors de la récupération des données' });
  }
}

/**
 * Envoyer les prédictions à un client
 */
async function sendPredictions(socket) {
  try {
    const predictions = await getTopTomorrowPredictions(10);
    socket.emit('tomorrow_predictions', predictions);
  } catch (error) {
    logger.error('Erreur envoi prédictions:', error);
  }
}

/**
 * Envoyer les listes (PEA, commodities) à un client
 */
async function sendLists(socket) {
  try {
    const [peaStocks, commodities] = await Promise.allSettled([
      getTopPEAStocks(10),
      getCommodities(20)
    ]);
    
    if (peaStocks.status === 'fulfilled') {
      socket.emit('pea_stocks', peaStocks.value);
    }
    
    if (commodities.status === 'fulfilled') {
      socket.emit('commodities', commodities.value);
    }
  } catch (error) {
    logger.error('Erreur envoi listes:', error);
  }
}
