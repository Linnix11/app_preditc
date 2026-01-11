/**
 * Service pour les matières premières (commodities)
 */
import YahooFinance from 'yahoo-finance2';
import logger from '../utils/logger.js';

const yahooFinance = new YahooFinance();

// Symboles des principales matières premières
const COMMODITIES = {
  // Métaux précieux
  'GC=F': { name: 'Or', category: 'Métaux Précieux', symbol: 'GOLD' },
  'SI=F': { name: 'Argent', category: 'Métaux Précieux', symbol: 'SILVER' },
  'PL=F': { name: 'Platine', category: 'Métaux Précieux', symbol: 'PLATINUM' },
  'PA=F': { name: 'Palladium', category: 'Métaux Précieux', symbol: 'PALLADIUM' },
  
  // Métaux industriels
  'HG=F': { name: 'Cuivre', category: 'Métaux Industriels', symbol: 'COPPER' },
  'ZC=F': { name: 'Maïs', category: 'Agriculture', symbol: 'CORN' },
  'ZS=F': { name: 'Soja', category: 'Agriculture', symbol: 'SOYBEAN' },
  'ZW=F': { name: 'Blé', category: 'Agriculture', symbol: 'WHEAT' },
  
  // Énergie
  'CL=F': { name: 'Pétrole Brut (WTI)', category: 'Énergie', symbol: 'OIL' },
  'NG=F': { name: 'Gaz Naturel', category: 'Énergie', symbol: 'NATURAL_GAS' },
  'RB=F': { name: 'Essence', category: 'Énergie', symbol: 'GASOLINE' },
  
  // Autres
  'KC=F': { name: 'Café', category: 'Agriculture', symbol: 'COFFEE' },
  'SB=F': { name: 'Sucre', category: 'Agriculture', symbol: 'SUGAR' },
  'CT=F': { name: 'Coton', category: 'Agriculture', symbol: 'COTTON' }
};

/**
 * Obtenir les données des matières premières
 */
export async function getCommodities(limit = 15) {
  try {
    const commodities = [];
    const symbols = Object.keys(COMMODITIES);
    
    // Récupérer les données pour toutes les matières premières
    for (const symbol of symbols) {
      try {
        const quote = await yahooFinance.quote(symbol);
        const commodityInfo = COMMODITIES[symbol];
        
        if (!quote || (!quote.regularMarketPrice && !quote.price)) {
          continue;
        }

        const currentPrice = quote.regularMarketPrice || quote.price || 0;
        const previousClose = quote.regularMarketPreviousClose || quote.previousClose || currentPrice;
        const change = currentPrice - previousClose;
        const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;
        
        commodities.push({
          symbol: commodityInfo.symbol,
          fullSymbol: symbol,
          name: commodityInfo.name,
          category: commodityInfo.category,
          price: parseFloat(currentPrice.toFixed(2)),
          change: parseFloat(change.toFixed(2)),
          change_percent: parseFloat(changePercent.toFixed(2)),
          high: quote.regularMarketDayHigh || quote.dayHigh || currentPrice,
          low: quote.regularMarketDayLow || quote.dayLow || currentPrice,
          volume: quote.regularMarketVolume || quote.volume || 0,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.warn(`Erreur récupération ${symbol}:`, error.message);
      }
    }
    
    // Trier par variation (plus volatiles en premier)
    const sorted = commodities.sort((a, b) => Math.abs(b.change_percent) - Math.abs(a.change_percent));
    
    return {
      commodities: sorted.slice(0, limit),
      count: sorted.length,
      timestamp: new Date().toISOString(),
      source: 'Yahoo Finance'
    };
  } catch (error) {
    logger.error('Erreur getCommodities:', error);
    return {
      commodities: [],
      count: 0,
      error: error.message
    };
  }
}

/**
 * Obtenir les matières premières par catégorie
 */
export async function getCommoditiesByCategory() {
  try {
    const allCommodities = await getCommodities(50);
    const byCategory = {};
    
    allCommodities.commodities.forEach(commodity => {
      if (!byCategory[commodity.category]) {
        byCategory[commodity.category] = [];
      }
      byCategory[commodity.category].push(commodity);
    });
    
    return {
      byCategory,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Erreur getCommoditiesByCategory:', error);
    return {
      byCategory: {},
      error: error.message
    };
  }
}
