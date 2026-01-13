import YahooFinance from 'yahoo-finance2';
import logger from '../utils/logger.js';

const yahooFinance = new YahooFinance();

const PEA_STOCKS = [
  'AIR.PA',
  'SAN.PA',
  'OR.PA',
  'MC.PA',
  'TTE.PA',
  'BNP.PA',
  'SAF.PA',
  'VIE.PA',
  'ATO.PA',
  'KER.PA',
  'ML.PA',
  'DG.PA',
  'CAP.PA',
  'EL.PA',
  'EN.PA',
  'ASML.AS',
  'SAP.DE',
  'NOVN.SW',
  'ROG.SW',
  'NESTE.HE'
];

export async function getTopPEAStocks(limit = 10) {
  try {
    const stocks = [];

    for (const symbol of PEA_STOCKS.slice(0, 15)) {
      try {
        const quote = await yahooFinance.quote(symbol);

        if (!quote || (!quote.regularMarketPrice && !quote.price)) {
          continue;
        }

        const currentPrice = quote.regularMarketPrice || quote.price || 0;
        const previousClose = quote.regularMarketPreviousClose || quote.previousClose || currentPrice;
        const change = currentPrice - previousClose;
        const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

        const score = calculateInvestmentScore(quote, changePercent);

        stocks.push({
          symbol: symbol.split('.')[0],
          fullSymbol: symbol,
          name: quote.longName || quote.shortName || symbol,
          price: parseFloat(currentPrice.toFixed(2)),
          change: parseFloat(change.toFixed(2)),
          change_percent: parseFloat(changePercent.toFixed(2)),
          volume: quote.regularMarketVolume || quote.volume || 0,
          marketCap: quote.marketCap || null,
          pe_ratio: quote.trailingPE || null,
          dividend_yield: quote.dividendYield ? (quote.dividendYield * 100).toFixed(2) : null,
          score: score,
          recommendation: getRecommendation(score, changePercent),
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.warn(`Erreur récupération ${symbol}:`, error.message);
      }
    }

    const sorted = stocks.sort((a, b) => b.score - a.score);

    return {
      stocks: sorted.slice(0, limit),
      count: sorted.length,
      timestamp: new Date().toISOString(),
      source: 'Yahoo Finance'
    };
  } catch (error) {
    logger.error('Erreur getTopPEAStocks:', error);
    return {
      stocks: [],
      count: 0,
      error: error.message
    };
  }
}

function calculateInvestmentScore(quote, changePercent) {
  let score = 50;

  if (quote.dividendYield) {
    const yieldPercent = quote.dividendYield * 100;
    if (yieldPercent > 3) score += 15;
    else if (yieldPercent > 2) score += 10;
    else if (yieldPercent > 1) score += 5;
  }

  if (quote.trailingPE) {
    if (quote.trailingPE > 0 && quote.trailingPE < 15) score += 10;
    else if (quote.trailingPE >= 15 && quote.trailingPE < 25) score += 5;
  }

  if (quote.regularMarketVolume) {
    const volume = quote.regularMarketVolume;
    if (volume > 1000000) score += 10;
    else if (volume > 500000) score += 5;
  }

  if (changePercent > 0) {
    if (changePercent > 5) score += 10;
    else if (changePercent > 2) score += 5;
  } else if (changePercent < -5) {
    score -= 10;
  }

  if (quote.marketCap) {
    if (quote.marketCap > 100000000000) score += 10;
    else if (quote.marketCap > 50000000000) score += 5;
  }

  return Math.min(100, Math.max(0, score));
}

function getRecommendation(score, changePercent) {
  if (score >= 80) return 'Fortement Recommandé';
  if (score >= 65) return 'Recommandé';
  if (score >= 50) return 'À Surveiller';
  if (score >= 35) return 'Prudence';
  return 'Non Recommandé';
}
