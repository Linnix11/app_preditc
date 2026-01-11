# Guide d'Installation

## Prérequis

- Python 3.9+
- Node.js 18+
- npm ou yarn

## Installation Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

## Configuration Backend

Créez un fichier `.env` dans `backend/`:

```env
# Optionnel - pour Google Custom Search
GOOGLE_API_KEY=your_key_here
GOOGLE_CSE_ID=your_cse_id_here

# Optionnel - pour Alpha Vantage (si vous avez une clé)
ALPHA_VANTAGE_API_KEY=your_key_here
```

## Démarrage Backend

```bash
cd backend
uvicorn main:app --reload
```

L'API sera disponible sur http://localhost:8000

## Installation Frontend

```bash
cd frontend
npm install
```

## Démarrage Frontend

```bash
cd frontend
npm run dev
```

L'application sera disponible sur http://localhost:3000

## Vérification

1. Ouvrez http://localhost:3000
2. Vérifiez que le dashboard se charge
3. Testez la recherche d'un symbole (ex: AAPL)
4. Vérifiez les données en temps réel

## Dépannage

### Erreur de connexion WebSocket
- Vérifiez que le backend est démarré
- Vérifiez les CORS dans `backend/main.py`

### Pas de données
- Vérifiez votre connexion internet
- Yahoo Finance peut avoir des limites de taux
- Attendez quelques secondes entre les requêtes

### Erreurs Python
- Vérifiez que toutes les dépendances sont installées
- Utilisez Python 3.9+
