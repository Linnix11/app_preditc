# Documentation API - Prédictions Boursières

## Base URL
```
http://localhost:8000
```

## Endpoints

### Health Check
```
GET /api/health
```
Vérifie l'état de l'API et des services.

### Market Data

#### Obtenir une cotation
```
GET /api/market/quote/{symbol}
```
Exemple: `GET /api/market/quote/AAPL`

#### Obtenir plusieurs cotations
```
GET /api/market/quotes?symbols=AAPL,MSFT,GOOGL
```

#### Données historiques
```
GET /api/market/historical/{symbol}?period=1mo&interval=1d
```

#### Recherche de symbole
```
GET /api/market/search?query=AAPL
```

### Predictions

#### Prédiction pour un symbole
```
GET /api/predictions/{symbol}?timeframe=1d
```

#### Prédictions multiples
```
GET /api/predictions/batch/predictions?symbols=AAPL,MSFT&timeframe=1d
```

### Analysis

#### Analyse technique
```
GET /api/analysis/{symbol}
```

### News

#### Actualités pour un symbole
```
GET /api/news/{symbol}?limit=10
```

### Google Services

#### Statut des APIs Google
```
GET /api/google/status
```

#### Recherche d'actualités Google
```
GET /api/google/news?query=AAPL&limit=10
```

## WebSocket

### Connexion temps réel
```
WS /ws/live
```

Envoie des données de marché en temps réel toutes les secondes.

## Format des Réponses

### Prédiction
```json
{
  "symbol": "AAPL",
  "timestamp": "2024-01-01T12:00:00",
  "current_price": 150.00,
  "prediction": {
    "ensemble": {
      "price": 152.50,
      "change_percent": 1.67,
      "direction": "up"
    }
  },
  "confidence": {
    "score": 75,
    "level": "high"
  },
  "risk_factors": [...],
  "sources": {...},
  "methodology": {...}
}
```
