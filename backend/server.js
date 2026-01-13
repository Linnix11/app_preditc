import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import logger from './utils/logger.js';

dotenv.config();

import marketRoutes from './routes/market.js';
import predictionRoutes from './routes/predictions.js';
import tomorrowPredictionRoutes from './routes/tomorrowPredictions.js';
import analysisRoutes from './routes/analysis.js';
import newsRoutes from './routes/news.js';
import marketNewsRoutes from './routes/marketNews.js';
import peaRoutes from './routes/pea.js';
import commoditiesRoutes from './routes/commodities.js';
import googleRoutes from './routes/google.js';

import { initializeServices, cleanupServices } from './services/index.js';
import { setupWebSocket } from './websocket/socketManager.js';

const PORT = process.env.PORT || 8000;
const HOST = process.env.HOST || '0.0.0.0';

const app = express();

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:5173"
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173"
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.json({
    message: "API Prédictions Boursières",
    version: "2.0.0",
    status: "online",
    docs: "/api/health",
    endpoints: {
      market: "/api/market",
      predictions: "/api/predictions",
      analysis: "/api/analysis",
      news: "/api/news",
      google: "/api/google"
    }
  });
});

app.get('/api/health', async (req, res) => {
  try {
    const dataFetcher = (await import('./services/dataFetcher.js')).default;
    const health = await dataFetcher.checkHealth();

    res.json({
      status: "healthy",
      timestamp: Date.now(),
      services: {
        data_fetcher: health,
        websocket: {
          active: io.engine.clientsCount > 0,
          connections: io.engine.clientsCount
        }
      }
    });
  } catch (error) {
    logger.error('Health check error:', error);
    res.status(503).json({
      status: "unhealthy",
      error: error.message
    });
  }
});

app.use('/api/market', marketRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/tomorrow-predictions', tomorrowPredictionRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/market-news', marketNewsRoutes);
app.use('/api/pea', peaRoutes);
app.use('/api/commodities', commoditiesRoutes);
app.use('/api/google', googleRoutes);

app.use((err, req, res, next) => {
  logger.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Erreur interne du serveur',
    status: err.status || 500
  });
});

setupWebSocket(io);

process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await cleanupServices();
  httpServer.close(() => {
    logger.info('HTTP server closed');
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received: closing HTTP server');
  await cleanupServices();
  httpServer.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

async function startServer() {
  try {
    await initializeServices();

    httpServer.listen(PORT, HOST, () => {
      logger.info(`🚀 Serveur démarré sur http://${HOST}:${PORT}`);
      logger.info(`📊 API disponible sur http://${HOST}:${PORT}/api`);
      logger.info(`🔌 WebSocket disponible sur ws://${HOST}:${PORT}`);
    });
  } catch (error) {
    logger.error('Erreur lors du démarrage:', error);
    process.exit(1);
  }
}

startServer();

export default app;
