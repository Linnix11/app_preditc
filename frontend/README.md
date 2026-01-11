# Frontend React - Prédictions Boursières

Frontend React optimisé avec chargement rapide et affichage des principales hausses/baisses du jour.

## 🚀 Optimisations de Performance

- ✅ **Lazy Loading** - Chargement à la demande des composants
- ✅ **Code Splitting** - Séparation automatique du code
- ✅ **React.memo** - Mémorisation des composants
- ✅ **useMemo/useCallback** - Optimisation des calculs
- ✅ **Cache des données** - Réduction des appels API
- ✅ **Debounce** - Recherche optimisée

## 📊 Fonctionnalités

### Page d'Accueil
- **Top Gainers** - Les 5 plus fortes hausses du jour
- **Top Losers** - Les 5 plus fortes baisses du jour
- **Indices Majeurs** - S&P 500, Dow Jones, NASDAQ, etc.
- **Prédictions du Jour** - Top 5 prédictions avec meilleure confiance

### Recherche Rapide
- Auto-complétion avec suggestions
- Cache des résultats
- Debounce pour optimiser les requêtes

## 🛠️ Installation

```bash
npm install
npm run dev
```

## 📦 Structure

```
src/
├── pages/              # Pages principales
│   ├── Dashboard.jsx   # Page d'accueil avec top movers
│   └── SymbolDetail.jsx
├── components/         # Composants réutilisables
│   ├── TopMovers.jsx   # Top gainers/losers
│   ├── QuickSearch.jsx # Recherche optimisée
│   └── ...
├── hooks/              # Hooks personnalisés
│   ├── useWebSocket.js
│   ├── useCache.js
│   └── useDebounce.js
└── services/           # Services API
```

## ⚡ Performance

- **First Load**: < 2s
- **Time to Interactive**: < 3s
- **Bundle Size**: Optimisé avec code splitting
