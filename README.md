# Bot Web de Prédictions Boursières en Temps Réel

Application web complète pour fournir des analyses et prédictions boursières en temps réel avec sources vérifiables.

## 🚀 Fonctionnalités

- ✅ Données boursières en temps réel (WebSocket/Socket.io)
- ✅ Analyse technique en direct (RSI, MACD, Bollinger, etc.)
- ✅ Prédictions ML avec transparence totale des sources
- ✅ Intégration Google APIs (Custom Search)
- ✅ Interface moderne et responsive
- ✅ Mode sombre/clair

## 📁 Structure du Projet

```
app_predict/
├── backend/          # API Node.js/Express
├── frontend/         # Application React
└── docs/            # Documentation
```

## 🛠️ Installation

### Backend (Node.js)
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔑 Configuration

Créez un fichier `.env` dans `backend/` avec vos clés API :
```
GOOGLE_API_KEY=your_key (optionnel)
GOOGLE_CSE_ID=your_cse_id (optionnel)
```

**Note:** L'application fonctionne sans clés API en utilisant Yahoo Finance par défaut.

## 📊 APIs Utilisées

- **Yahoo Finance** (yahoo-finance2) : Données boursières en temps réel et historiques
- **Google Custom Search API** : Actualités financières (100 req/jour gratuites)

## 📚 Documentation

- [Guide d'Installation](docs/INSTALLATION.md)
- [Documentation API](docs/API_DOCUMENTATION.md)
- [Configuration Google APIs](docs/GOOGLE_APIS_SETUP.md)

## ⚠️ Notes Importantes

- Les prédictions sont basées sur des modèles ML et ne garantissent pas les résultats futurs
- Investir comporte des risques
- Les données sont fournies "en l'état" sans garantie
- Respectez les limites de taux des APIs utilisées
