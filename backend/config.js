import dotenv from 'dotenv';

dotenv.config();

const config = {
  port: parseInt(process.env.PORT || '8004', 10),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',

  alphaVantageApiKey: process.env.ALPHA_VANTAGE_API_KEY || null,
  googleApiKey: process.env.GOOGLE_API_KEY || null,
  googleCseId: process.env.GOOGLE_CSE_ID || null,

  updateInterval: parseInt(process.env.UPDATE_INTERVAL || '1', 10),
  cacheTtl: parseInt(process.env.CACHE_TTL || '60', 10),
  maxConnections: parseInt(process.env.MAX_CONNECTIONS || '100', 10),

  httpTimeout: parseFloat(process.env.HTTP_TIMEOUT || '10000'),
  requestTimeout: parseFloat(process.env.REQUEST_TIMEOUT || '30000'),

  alphaVantageBaseUrl: 'https://www.alphavantage.co/query',
  yahooFinanceBaseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart',

  redisUrl: process.env.REDIS_URL || null,

  corsOrigins: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ]
};

export default config;
