# Backend Node.js - Prédictions Boursières

Backend entièrement en JavaScript/Node.js pour l'API de prédictions boursières en temps réel.

## 🚀 Installation

```bash
npm install
```

## ⚙️ Configuration

Copiez `.env.example` vers `.env` et configurez vos clés API :

```env
PORT=8000
GOOGLE_API_KEY=your_key (optionnel)
GOOGLE_CSE_ID=your_cse_id (optionnel)
```

## 🏃 Démarrage

### Mode développement
```bash
npm run dev
```

### Mode production
```bash
npm start
```

Le serveur sera disponible sur `http://localhost:8000`

## 📁 Structure

```
backend/
├── server.js              # Serveur Express principal
├── config.js              # Configuration
├── package.json           # Dépendances
├── routes/                # Routes API
│   ├── market.js
│   ├── predictions.js
│   ├── analysis.js
│   ├── news.js
│   └── google.js
├── services/              # Services métier
│   ├── dataFetcher.js
│   ├── predictionService.js
│   ├── technicalAnalysis.js
│   ├── newsService.js
│   ├── googleService.js
│   └── index.js
├── utils/                 # Utilitaires
│   ├── logger.js
│   ├── validators.js
│   └── exceptions.js
└── websocket/             # WebSocket
    └── socketManager.js
```

## 📊 APIs Disponibles

- `GET /api/market/quote/:symbol` - Cotation en temps réel
- `GET /api/market/quotes?symbols=AAPL,MSFT` - Plusieurs cotations
- `GET /api/market/historical/:symbol` - Données historiques
- `GET /api/predictions/:symbol` - Prédiction ML
- `GET /api/analysis/:symbol` - Analyse technique
- `GET /api/news/:symbol` - Actualités
- `GET /api/health` - État du serveur

## 🔌 WebSocket

Le serveur expose un WebSocket via Socket.io sur le même port.

Événements :
- `live_market_data` - Données de marché en temps réel
- `error` - Erreurs

## 📦 Dépendances Principales

- **express** - Framework web
- **socket.io** - WebSocket
- **yahoo-finance2** - Données boursières
- **technicalindicators** - Indicateurs techniques
- **ml-regression** - Machine Learning
- **winston** - Logging
