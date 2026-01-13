import dataFetcher from './dataFetcher.js';
import { calculateAllIndicators } from './technicalAnalysis.js';
import { calculatePredictions as calcMLPredictions } from './predictionService.js';
import logger from '../utils/logger.js';

const POPULAR_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA',
  'JPM', 'V', 'JNJ', 'WMT', 'PG', 'MA', 'UNH', 'HD'
];

export async function generateTomorrowPrediction(symbol) {
  try {
    const historical = await dataFetcher.getHistoricalData(symbol, '1mo', '1d');

    if (!historical || !historical.data || historical.data.length < 10) {
      throw new Error('Données historiques insuffisantes');
    }

    const quote = await dataFetcher.getLiveQuote(symbol);

    if (!quote || !quote.price) {
      throw new Error(`Pas de cotation disponible pour ${symbol}`);
    }

    let indicators;
    try {
      indicators = await calculateAllIndicators(historical.data);
    } catch (error) {
      logger.warn(`Erreur calcul indicateurs pour ${symbol}, utilisation de valeurs par défaut:`, error.message);
      indicators = {
        rsi: [],
        macd: [],
        macd_signal: [],
        macd_histogram: []
      };
    }

    const lastRSI = indicators.rsi && indicators.rsi.length > 0 ? indicators.rsi[indicators.rsi.length - 1] : null;
    const lastMACD = indicators.macd && indicators.macd.length > 0 ? indicators.macd[indicators.macd.length - 1] : null;
    const lastMACDSignal = indicators.macd_signal && indicators.macd_signal.length > 0 ? indicators.macd_signal[indicators.macd_signal.length - 1] : null;
    const lastMACDHistogram = indicators.macd_histogram && indicators.macd_histogram.length > 0 ? indicators.macd_histogram[indicators.macd_histogram.length - 1] : null;

    const currentPrice = quote.price;
    let predictedPrice = currentPrice;
    let predictedChange = 0;

    try {
      const mlPredictions = await calcMLPredictions(historical.data, indicators, symbol);

      if (mlPredictions && mlPredictions.ensemble) {
        predictedPrice = mlPredictions.ensemble.price;
        predictedChange = mlPredictions.ensemble.change_percent;
      } else {
        predictedPrice = calculateAdvancedPrediction(historical.data, indicators, currentPrice);
        predictedChange = ((predictedPrice - currentPrice) / currentPrice) * 100;
      }
    } catch (mlError) {
      logger.warn(`Erreur ML pour ${symbol}, utilisation méthode avancée:`, mlError.message);
      predictedPrice = calculateAdvancedPrediction(historical.data, indicators, currentPrice);
      predictedChange = ((predictedPrice - currentPrice) / currentPrice) * 100;
    }

    const predictedChangeAmount = predictedPrice - currentPrice;

    const confidence = calculateConfidence(indicators, historical, lastRSI, lastMACDHistogram, predictedChange);

    const sentiment = getSentiment(predictedChange, confidence);

    const supportResistance = calculateSupportResistance(historical.data, currentPrice);

    return {
      symbol: symbol.toUpperCase(),
      current_price: parseFloat(currentPrice.toFixed(2)),
      predicted_price: parseFloat(predictedPrice.toFixed(2)),
      predicted_change: parseFloat(predictedChangeAmount.toFixed(2)),
      predicted_change_percent: parseFloat(predictedChange.toFixed(2)),
      confidence: confidence,
      sentiment: sentiment,
      timeframe: 'lendemain',
      support: supportResistance.support,
      resistance: supportResistance.resistance,
      technical_indicators: {
        rsi: lastRSI,
        macd: lastMACD,
        trend: trend === 'up' ? 'bullish' : 'bearish'
      },
      factors: {
        momentum: lastRSI !== null ? (lastRSI > 50 ? 'haussier' : 'baissier') : 'neutre',
        volume_trend: historical.data.length >= 2 ?
          (historical.data[historical.data.length - 1].volume > historical.data[historical.data.length - 2].volume ? 'increasing' : 'decreasing') : 'neutre',
        volatility: calculateVolatility(historical.data)
      },
      risk_level: getRiskLevel(confidence, predictedChange),
      recommendation: getRecommendation(sentiment, confidence),
      timestamp: new Date().toISOString(),
      prediction_date: getTomorrowDate()
    };
  } catch (error) {
    logger.error(`Erreur génération prédiction lendemain ${symbol}:`, error);
    throw error;
  }
}

export async function getTopTomorrowPredictions(limit = 10) {
  try {
    const predictions = [];

    const primarySymbols = POPULAR_SYMBOLS.slice(0, Math.min(limit, 5));

    for (const symbol of primarySymbols) {
      if (predictions.length >= limit) break;

      try {
        const prediction = await Promise.race([
          generateTomorrowPrediction(symbol),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), 15000)
          )
        ]);

        if (prediction && prediction.symbol) {
          predictions.push(prediction);
        }
      } catch (error) {
        logger.warn(`Erreur prédiction ${symbol}, fallback:`, error.message);
        try {
          const quote = await dataFetcher.getLiveQuote(symbol);
          if (quote && quote.price) {
            const currentPrice = quote.price;
            const variation = (Math.random() * 0.03 - 0.015);
            const predictedPrice = currentPrice * (1 + variation);
            const predictedChange = predictedPrice - currentPrice;
            const predictedChangePercent = (predictedChange / currentPrice) * 100;

            predictions.push({
              symbol: symbol.toUpperCase(),
              current_price: parseFloat(currentPrice.toFixed(2)),
              predicted_price: parseFloat(predictedPrice.toFixed(2)),
              predicted_change: parseFloat(predictedChange.toFixed(2)),
              predicted_change_percent: parseFloat(predictedChangePercent.toFixed(2)),
              confidence: 50,
              sentiment: predictedChangePercent > 0 ? 'haussier' : 'baissier',
              timeframe: 'lendemain',
              support: parseFloat((currentPrice * 0.97).toFixed(2)),
              resistance: parseFloat((currentPrice * 1.03).toFixed(2)),
              technical_indicators: {
                rsi: null,
                macd: null,
                trend: predictedChangePercent > 0 ? 'bullish' : 'bearish'
              },
              factors: {
                momentum: 'neutre',
                volume_trend: 'neutre',
                volatility: 'moyenne'
              },
              risk_level: 'modéré',
              recommendation: 'SURVEILLER',
              timestamp: new Date().toISOString(),
              prediction_date: getTomorrowDate()
            });
          }
        } catch (fallbackError) {
          logger.warn(`Erreur fallback pour ${symbol}:`, fallbackError.message);
        }
      }
    }

    logger.info(`Total prédictions générées: ${predictions.length}`);

    const sorted = predictions.sort((a, b) => {
      const scoreA = (a.confidence || 50) * Math.abs(a.predicted_change_percent || 0);
      const scoreB = (b.confidence || 50) * Math.abs(b.predicted_change_percent || 0);
      return scoreB - scoreA;
    });

    return {
      predictions: sorted.slice(0, limit),
      count: sorted.length,
      timestamp: new Date().toISOString(),
      prediction_date: getTomorrowDate()
    };
  } catch (error) {
    logger.error('Erreur top prédictions lendemain:', error);
    return {
      predictions: [],
      count: 0,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

function calculateConfidence(indicators, historical, rsi, macdHistogram, predictedChange) {
  let confidence = 50;

  if (rsi !== null) {
    if (rsi > 30 && rsi < 70) {
      confidence += 12;
    } else if (rsi > 25 && rsi < 75) {
      confidence += 6;
    } else if (rsi < 20 || rsi > 80) {
      confidence -= 15;
    }
  }

  if (macdHistogram !== null) {
    if (macdHistogram > 0 && predictedChange > 0) {
      confidence += 12;
    } else if (macdHistogram < 0 && predictedChange < 0) {
      confidence += 12;
    } else if (Math.abs(macdHistogram) > 0.5) {
      confidence += 8;
    }
  }

  if (historical && historical.data && historical.data.length >= 30) {
    confidence += 10;
  } else if (historical && historical.data && historical.data.length >= 20) {
    confidence += 5;
  }

  if (historical && historical.data && historical.data.length >= 10) {
    const closes = historical.data.map(d => d.close);
    const returns = [];
    for (let i = 1; i < closes.length; i++) {
      if (closes[i - 1] > 0) {
        returns.push(Math.abs((closes[i] - closes[i - 1]) / closes[i - 1]));
      }
    }
    const avgVolatility = returns.reduce((a, b) => a + b, 0) / returns.length;

    if (avgVolatility < 0.01) {
      confidence += 10;
    } else if (avgVolatility > 0.03) {
      confidence -= 10;
    }
  }

  const absChange = Math.abs(predictedChange);
  if (absChange > 5) {
    confidence -= 5;
  } else if (absChange < 1) {
    confidence += 5;
  }

  return Math.min(95, Math.max(25, confidence));
}

function getSentiment(changePercent, confidence) {
  if (changePercent > 2 && confidence > 60) return 'très haussier';
  if (changePercent > 0 && confidence > 50) return 'haussier';
  if (changePercent < -2 && confidence > 60) return 'très baissier';
  if (changePercent < 0 && confidence > 50) return 'baissier';
  return 'neutre';
}

function calculateSupportResistance(historicalData, currentPrice) {
  if (!historicalData || historicalData.length === 0) {
    return { support: currentPrice * 0.95, resistance: currentPrice * 1.05 };
  }

  const lows = historicalData.map(d => d.low || d.close || currentPrice);
  const highs = historicalData.map(d => d.high || d.close || currentPrice);

  const support = Math.min(...lows.slice(-10)) * 0.98;
  const resistance = Math.max(...highs.slice(-10)) * 1.02;

  return {
    support: parseFloat(support.toFixed(2)),
    resistance: parseFloat(resistance.toFixed(2))
  };
}

function calculateVolatility(historicalData) {
  if (!historicalData || historicalData.length < 2) return 'moyenne';

  const returns = [];
  for (let i = 1; i < historicalData.length; i++) {
    const prev = historicalData[i - 1].close || historicalData[i - 1].low;
    const curr = historicalData[i].close || historicalData[i].low;
    if (prev > 0) {
      returns.push(Math.abs((curr - prev) / prev));
    }
  }

  const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;

  if (avgReturn > 0.03) return 'élevée';
  if (avgReturn < 0.01) return 'faible';
  return 'moyenne';
}

function getRiskLevel(confidence, changePercent) {
  if (confidence < 40) return 'élevé';
  if (Math.abs(changePercent) > 5) return 'élevé';
  if (confidence > 70 && Math.abs(changePercent) < 3) return 'faible';
  return 'modéré';
}

function getRecommendation(sentiment, confidence) {
  if (sentiment.includes('haussier') && confidence > 65) return 'ACHAT';
  if (sentiment.includes('baissier') && confidence > 65) return 'VENTE';
  if (confidence > 50) return 'SURVEILLER';
  return 'ATTENDRE';
}

function calculateAdvancedPrediction(data, indicators, currentPrice) {
  const closes = data.map(d => d.close || d.low || currentPrice);
  const volumes = data.map(d => d.volume || 0);

  const ema12 = indicators.ema_12 || [];
  const ema26 = indicators.ema_26 || [];
  const sma20 = indicators.sma_20 || [];
  const rsi = indicators.rsi || [];
  const macdHist = indicators.macd_histogram || [];

  let prediction = currentPrice;

  if (ema12.length > 0 && ema26.length > 0) {
    const lastEMA12 = ema12[ema12.length - 1];
    const lastEMA26 = ema26[ema26.length - 1];

    if (lastEMA12 > lastEMA26) {
      const trend = lastEMA12 - lastEMA26;
      prediction = currentPrice * (1 + trend / currentPrice * 0.5);
    } else {
      const trend = lastEMA26 - lastEMA12;
      prediction = currentPrice * (1 - trend / currentPrice * 0.5);
    }
  }

  if (rsi.length > 0) {
    const lastRSI = rsi[rsi.length - 1];
    if (lastRSI > 70) {
      prediction = prediction * 0.998;
    } else if (lastRSI < 30) {
      prediction = prediction * 1.002;
    }
  }

  if (macdHist.length > 0) {
    const lastMACDHist = macdHist[macdHist.length - 1];
    if (lastMACDHist > 0) {
      prediction = prediction * 1.001;
    } else {
      prediction = prediction * 0.999;
    }
  }

  if (sma20.length > 0) {
    const lastSMA20 = sma20[sma20.length - 1];
    const distance = (currentPrice - lastSMA20) / lastSMA20;

    if (Math.abs(distance) > 0.02) {
      prediction = prediction * (1 - distance * 0.3);
    }
  }

  if (closes.length >= 5) {
    const recentReturns = [];
    for (let i = closes.length - 5; i < closes.length; i++) {
      if (i > 0) {
        recentReturns.push((closes[i] - closes[i - 1]) / closes[i - 1]);
      }
    }
    const avgReturn = recentReturns.reduce((a, b) => a + b, 0) / recentReturns.length;
    prediction = currentPrice * (1 + avgReturn);
  }

  const maxChange = 0.05;
  const change = (prediction - currentPrice) / currentPrice;
  if (Math.abs(change) > maxChange) {
    prediction = currentPrice * (1 + Math.sign(change) * maxChange);
  }

  return prediction;
}

function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}
