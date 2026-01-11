/**
 * Configuration centralisée de l'application
 */
import dotenv from 'dotenv';

dotenv.config();

const config = {
  // Serveur
  port: parseInt(process.env.PORT || '8004', 10),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // API Keys (optionnelles)
  alphaVantageApiKey: process.env.ALPHA_VANTAGE_API_KEY || null,
  googleApiKey: process.env.GOOGLE_API_KEY || null,
  googleCseId: process.env.GOOGLE_CSE_ID || null,
  
  // Configuration données
  updateInterval: parseInt(process.env.UPDATE_INTERVAL || '1', 10), // secondes
  cacheTtl: parseInt(process.env.CACHE_TTL || '60', 10), // secondes
  maxConnections: parseInt(process.env.MAX_CONNECTIONS || '100', 10),
  
  // Timeouts
  httpTimeout: parseFloat(process.env.HTTP_TIMEOUT || '10000'), // ms
  requestTimeout: parseFloat(process.env.REQUEST_TIMEOUT || '30000'), // ms
  
  // URLs APIs
  alphaVantageBaseUrl: 'https://www.alphavantage.co/query',
  yahooFinanceBaseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart',
  
  // Redis (optionnel)
  redisUrl: process.env.REDIS_URL || null,
  
  // CORS
  corsOrigins: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ]
};

export default config;
