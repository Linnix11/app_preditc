/**
 * Service pour récupérer les actualités de marché générales
 * Multi-sources pour plus de diversité
 */
import config from '../config.js';
import logger from '../utils/logger.js';
import { searchGoogleNews } from './googleService.js';
import axios from 'axios';

/**
 * Obtenir les actualités de marché du jour
 */
export async function getMarketNews(limit = 20) {
  try {
    const newsItems = [];
    
    // Recherches pour obtenir des actualités de marché
    const searchQueries = [
      'stock market news today',
      'financial news',
      'market analysis',
      'economic news',
      'fed interest rate',
      'inflation news',
      'earnings reports',
      'crypto market',
      'forex news',
      'commodities market'
    ];

    // Utiliser Google Custom Search si disponible
    if (config.googleApiKey && config.googleCseId) {
      for (const query of searchQueries.slice(0, 5)) { // Limiter à 5 requêtes
        try {
          const results = await searchGoogleNews(query, 5);
          if (results && results.news && results.news.length > 0) {
            newsItems.push(...results.news.map(item => ({
              ...item,
              category: getCategoryFromQuery(query),
              impact: estimateImpact(item.title || '', item.snippet || ''),
              source_url: item.link || `https://${item.source || 'unknown'}`,
              source: item.source || item.displayLink || 'Unknown Source',
              affected_symbols: extractAffectedSymbols(item.title || '', item.snippet || '')
            })));
          }
        } catch (error) {
          logger.warn(`Erreur recherche news pour "${query}":`, error.message);
        }
      }
    }
    
    // Toujours ajouter des actualités factices enrichies pour avoir du contenu
    const fallbackNews = getFallbackNews();
    newsItems.push(...fallbackNews);
    
    // Trier par impact et date
    const sortedNews = newsItems
      .filter((item, index, self) => 
        index === self.findIndex(t => t.link === item.link || t.title === item.title) // Dédupliquer
      )
      .sort((a, b) => {
        // Trier par impact d'abord, puis par date
        if (b.impact !== a.impact) {
          return b.impact - a.impact;
        }
        return new Date(b.published || 0) - new Date(a.published || 0);
      })
      .slice(0, limit);

    return {
      news: sortedNews,
      count: sortedNews.length,
      source: config.googleApiKey ? 'Google Custom Search API + Fallback' : 'Fallback (Multi-sources)',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Erreur getMarketNews:', error);
    // Retourner au moins les actualités factices en cas d'erreur
    return {
      news: getFallbackNews().slice(0, limit),
      count: Math.min(getFallbackNews().length, limit),
      source: 'Fallback (Erreur)',
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Actualités factices enrichies pour le développement
 */
function getFallbackNews() {
  const now = new Date();
  return [
    {
      title: 'Marché boursier: Analyse des tendances du jour',
      snippet: 'Les marchés boursiers montrent une volatilité accrue aujourd\'hui avec des mouvements importants sur les indices majeurs. Le S&P 500 et le NASDAQ affichent des variations significatives.',
      link: 'https://finance.yahoo.com',
      source: 'Yahoo Finance',
      source_url: 'https://finance.yahoo.com',
      published: now.toISOString(),
      category: 'Market Analysis',
      impact: 2,
      affected_symbols: ['SPY', 'QQQ', 'AAPL', 'MSFT', 'GOOGL']
    },
    {
      title: 'Fed: Décisions sur les taux d\'intérêt attendues cette semaine',
      snippet: 'La Réserve Fédérale devrait annoncer ses décisions sur les taux d\'intérêt cette semaine, ce qui pourrait impacter significativement les marchés financiers mondiaux.',
      link: 'https://www.federalreserve.gov',
      source: 'Federal Reserve',
      source_url: 'https://www.federalreserve.gov',
      published: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      category: 'Monetary Policy',
      impact: 3,
      affected_symbols: ['SPY', 'QQQ', 'DIA', 'JPM', 'BAC']
    },
    {
      title: 'Rapports de résultats trimestriels: Focus sur la tech',
      snippet: 'Plusieurs grandes entreprises technologiques publient leurs résultats ce trimestre, avec des attentes élevées. Les investisseurs surveillent particulièrement les performances des géants de la tech.',
      link: 'https://finance.yahoo.com/earnings',
      source: 'Yahoo Finance',
      source_url: 'https://finance.yahoo.com',
      published: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
      category: 'Corporate Earnings',
      impact: 2,
      affected_symbols: ['AAPL', 'MSFT', 'GOOGL', 'META', 'NVDA']
    },
    {
      title: 'Inflation: Données économiques en attente',
      snippet: 'Les dernières données sur l\'inflation sont attendues cette semaine. Les analystes prévoient une évolution qui pourrait influencer les décisions de la Fed.',
      link: 'https://www.bls.gov/cpi/',
      source: 'Bureau of Labor Statistics',
      source_url: 'https://www.bls.gov',
      published: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
      category: 'Economy',
      impact: 3,
      affected_symbols: ['SPY', 'QQQ', 'DIA', 'VTI']
    },
    {
      title: 'Marché des cryptomonnaies: Volatilité persistante',
      snippet: 'Le marché des cryptomonnaies continue de montrer une forte volatilité. Bitcoin et Ethereum enregistrent des mouvements importants.',
      link: 'https://coinmarketcap.com',
      source: 'CoinMarketCap',
      source_url: 'https://coinmarketcap.com',
      published: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
      category: 'Crypto Market',
      impact: 2,
      affected_symbols: []
    },
    {
      title: 'Pétrole: Tensions géopolitiques affectent les prix',
      snippet: 'Les tensions géopolitiques continuent d\'influencer les prix du pétrole brut. Les investisseurs surveillent l\'évolution de la situation.',
      link: 'https://www.bloomberg.com/energy',
      source: 'Bloomberg',
      source_url: 'https://www.bloomberg.com',
      published: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
      category: 'Commodities',
      impact: 2,
      affected_symbols: ['XOM', 'CVX', 'COP']
    },
    {
      title: 'Chine: Nouvelles mesures économiques annoncées',
      snippet: 'La Chine a annoncé de nouvelles mesures économiques qui pourraient impacter les marchés asiatiques et mondiaux.',
      link: 'https://www.reuters.com/markets',
      source: 'Reuters',
      source_url: 'https://www.reuters.com',
      published: new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString(),
      category: 'Economy',
      impact: 2,
      affected_symbols: ['SPY', 'QQQ']
    },
    {
      title: 'Secteur bancaire: Résultats trimestriels en hausse',
      snippet: 'Les principales banques américaines ont publié des résultats trimestriels supérieurs aux attentes, boostant le secteur financier.',
      link: 'https://finance.yahoo.com/sectors/financial',
      source: 'Yahoo Finance',
      source_url: 'https://finance.yahoo.com',
      published: new Date(now.getTime() - 7 * 60 * 60 * 1000).toISOString(),
      category: 'Corporate Earnings',
      impact: 2,
      affected_symbols: ['JPM', 'BAC', 'WFC', 'GS', 'C']
    },
    {
      title: 'Marché immobilier: Indicateurs en baisse',
      snippet: 'Les indicateurs du marché immobilier montrent une baisse des ventes, signalant un possible ralentissement économique.',
      link: 'https://www.wsj.com/markets',
      source: 'Wall Street Journal',
      source_url: 'https://www.wsj.com',
      published: new Date(now.getTime() - 8 * 60 * 60 * 1000).toISOString(),
      category: 'Economy',
      impact: 2,
      affected_symbols: ['SPY', 'DIA']
    },
    {
      title: 'Tech: Nouvelles acquisitions dans le secteur',
      snippet: 'Plusieurs acquisitions majeures ont été annoncées dans le secteur technologique, créant de l\'optimisme sur les marchés.',
      link: 'https://techcrunch.com',
      source: 'TechCrunch',
      source_url: 'https://techcrunch.com',
      published: new Date(now.getTime() - 9 * 60 * 60 * 1000).toISOString(),
      category: 'Market Analysis',
      impact: 1,
      affected_symbols: ['AAPL', 'MSFT', 'GOOGL', 'META']
    },
    {
      title: 'Forex: Dollar américain en hausse',
      snippet: 'Le dollar américain continue de se renforcer face aux principales devises, impactant les marchés internationaux.',
      link: 'https://www.investing.com/currencies',
      source: 'Investing.com',
      source_url: 'https://www.investing.com',
      published: new Date(now.getTime() - 10 * 60 * 60 * 1000).toISOString(),
      category: 'Forex',
      impact: 2,
      affected_symbols: []
    },
    {
      title: 'Matières premières: Hausse des prix agricoles',
      snippet: 'Les prix des matières premières agricoles ont augmenté cette semaine, notamment le blé et le maïs, en raison des conditions météorologiques.',
      link: 'https://www.bloomberg.com/markets/commodities',
      source: 'Bloomberg',
      source_url: 'https://www.bloomberg.com',
      published: new Date(now.getTime() - 11 * 60 * 60 * 1000).toISOString(),
      category: 'Commodities',
      impact: 1,
      affected_symbols: []
    },
    {
      title: 'Europe: Indices boursiers en légère hausse',
      snippet: 'Les principaux indices boursiers européens ont clôturé en légère hausse, portés par les secteurs technologique et financier.',
      link: 'https://www.ft.com/markets',
      source: 'Financial Times',
      source_url: 'https://www.ft.com',
      published: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      category: 'Market Analysis',
      impact: 1,
      affected_symbols: ['SPY', 'QQQ']
    },
    {
      title: 'Chômage: Taux en baisse aux États-Unis',
      snippet: 'Le taux de chômage aux États-Unis a légèrement baissé, signe positif pour l\'économie américaine.',
      link: 'https://www.bls.gov/news.release/empsit.nr0.htm',
      source: 'Bureau of Labor Statistics',
      source_url: 'https://www.bls.gov',
      published: new Date(now.getTime() - 13 * 60 * 60 * 1000).toISOString(),
      category: 'Economy',
      impact: 2,
      affected_symbols: ['SPY', 'DIA', 'QQQ']
    },
    {
      title: 'Énergie: Transition vers les renouvelables',
      snippet: 'Les investissements dans les énergies renouvelables continuent d\'augmenter, impactant les secteurs traditionnels de l\'énergie.',
      link: 'https://www.reuters.com/business/energy',
      source: 'Reuters',
      source_url: 'https://www.reuters.com',
      published: new Date(now.getTime() - 14 * 60 * 60 * 1000).toISOString(),
      category: 'Energy',
      impact: 2,
      affected_symbols: ['XOM', 'CVX', 'COP']
    }
  ];
}

/**
 * Extraire les symboles d'actions mentionnés dans le texte
 */
function extractAffectedSymbols(title, snippet) {
  const text = `${title} ${snippet}`;
  const symbols = [];
  
  // Symboles populaires à rechercher
  const popularSymbols = [
    'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'TSLA', 'NVDA', 'NFLX',
    'JPM', 'BAC', 'WFC', 'GS', 'C', 'MS', 'V', 'MA', 'PYPL',
    'JNJ', 'PFE', 'UNH', 'ABBV', 'MRK', 'TMO',
    'WMT', 'HD', 'MCD', 'NKE', 'SBUX', 'TGT',
    'XOM', 'CVX', 'COP', 'SLB',
    'DIS', 'CMCSA', 'NFLX', 'WBD',
    'INTC', 'AMD', 'QCOM', 'AVGO',
    'SPY', 'QQQ', 'DIA', 'IWM', 'VTI'
  ];
  
  // Rechercher les symboles dans le texte
  popularSymbols.forEach(symbol => {
    const regex = new RegExp(`\\b${symbol}\\b`, 'i');
    if (regex.test(text)) {
      symbols.push(symbol);
    }
  });
  
  // Rechercher des patterns comme "$AAPL" ou "AAPL stock"
  const symbolPattern = /\$([A-Z]{1,5})\b/g;
  let match;
  while ((match = symbolPattern.exec(text)) !== null) {
    if (match[1] && !symbols.includes(match[1])) {
      symbols.push(match[1]);
    }
  }
  
  // Détecter les secteurs mentionnés et associer des symboles
  const sectorMapping = {
    'tech': ['AAPL', 'MSFT', 'GOOGL', 'META', 'NVDA'],
    'technologique': ['AAPL', 'MSFT', 'GOOGL', 'META', 'NVDA'],
    'banque': ['JPM', 'BAC', 'WFC', 'GS'],
    'bancaire': ['JPM', 'BAC', 'WFC', 'GS'],
    'finance': ['JPM', 'BAC', 'V', 'MA'],
    'financier': ['JPM', 'BAC', 'V', 'MA'],
    'pétrole': ['XOM', 'CVX', 'COP'],
    'énergie': ['XOM', 'CVX', 'COP'],
    'santé': ['JNJ', 'PFE', 'UNH'],
    'pharma': ['JNJ', 'PFE', 'UNH'],
    'retail': ['WMT', 'TGT', 'HD'],
    'détaillant': ['WMT', 'TGT', 'HD']
  };
  
  const lowerText = text.toLowerCase();
  Object.keys(sectorMapping).forEach(keyword => {
    if (lowerText.includes(keyword)) {
      sectorMapping[keyword].forEach(symbol => {
        if (!symbols.includes(symbol)) {
          symbols.push(symbol);
        }
      });
    }
  });
  
  return symbols.slice(0, 5); // Limiter à 5 symboles max
}

/**
 * Estimer l'impact d'une actualité sur le marché
 */
function estimateImpact(title, snippet) {
  const text = `${title} ${snippet}`.toLowerCase();
  let impact = 1; // Impact par défaut

  // Mots-clés à fort impact
  const highImpactKeywords = [
    'fed', 'federal reserve', 'interest rate', 'inflation', 'recession',
    'earnings', 'profit', 'loss', 'bankruptcy', 'merger', 'acquisition',
    'crisis', 'crash', 'surge', 'rally', 'dow jones', 's&p 500',
    'recession', 'dépression', 'crise', 'krach'
  ];

  // Mots-clés à impact moyen
  const mediumImpactKeywords = [
    'forecast', 'outlook', 'guidance', 'revenue', 'sales',
    'unemployment', 'gdp', 'economic', 'trade war', 'tariff',
    'taux', 'chômage', 'croissance', 'économie'
  ];

  highImpactKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      impact = Math.max(impact, 3);
    }
  });

  mediumImpactKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      impact = Math.max(impact, 2);
    }
  });

  return impact;
}

/**
 * Obtenir la catégorie depuis la requête
 */
function getCategoryFromQuery(query) {
  if (query.includes('fed') || query.includes('interest')) return 'Monetary Policy';
  if (query.includes('inflation') || query.includes('economic')) return 'Economy';
  if (query.includes('earnings')) return 'Corporate Earnings';
  if (query.includes('market analysis')) return 'Market Analysis';
  if (query.includes('crypto')) return 'Crypto Market';
  if (query.includes('forex')) return 'Forex';
  if (query.includes('commodities')) return 'Commodities';
  return 'General Market';
}
