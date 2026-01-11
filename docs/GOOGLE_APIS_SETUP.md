# Configuration des APIs Google

## Google Custom Search API

### Avantages
- ✅ 100 requêtes/jour gratuites
- ✅ Recherche d'actualités financières
- ✅ Facile à configurer

### Configuration

1. **Créer un projet Google Cloud**
   - Aller sur https://console.cloud.google.com
   - Créer un nouveau projet

2. **Activer Custom Search API**
   - Dans la console, activer "Custom Search API"
   - Créer une clé API

3. **Créer un Custom Search Engine**
   - Aller sur https://programmablesearchengine.google.com
   - Créer un nouveau moteur de recherche
   - Configurer pour rechercher sur tout le web
   - Obtenir l'ID du moteur de recherche (CSE ID)

4. **Configurer dans .env**
   ```
   GOOGLE_API_KEY=your_api_key_here
   GOOGLE_CSE_ID=your_cse_id_here
   ```

## Google Trends API

### Statut
❌ **Pas d'API officielle gratuite disponible**

### Alternatives
1. **pytrends** (bibliothèque Python non-officielle)
   ```python
   pip install pytrends
   ```
   - Limite: ~5 requêtes/heure
   - Nécessite des proxies pour plus de requêtes

2. **Alpha Vantage News & Sentiment API**
   - Alternative recommandée
   - Données de sentiment agrégées

## Google Finance API

### Statut
❌ **API publique non disponible**

Google Finance a fermé son API publique. Alternatives:
- Yahoo Finance (yfinance)
- Alpha Vantage
- IEX Cloud

## Google Sheets API

### Configuration
1. Activer Google Sheets API dans Google Cloud Console
2. Configurer OAuth2 pour l'authentification
3. Créer des credentials OAuth2

### Note
L'export vers Google Sheets nécessite une configuration OAuth2 complète, ce qui est complexe pour une utilisation simple. Pour un usage basique, utilisez l'export CSV/JSON.

## Recommandations

Pour cette application, nous utilisons:
- ✅ **Yahoo Finance** (yfinance) - Données boursières gratuites et fiables
- ✅ **Google Custom Search** - Actualités (100 req/jour gratuites)
- ⚠️ **Alpha Vantage** (optionnel) - Pour plus de données si vous avez une clé API
