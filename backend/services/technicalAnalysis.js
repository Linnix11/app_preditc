import { RSI, MACD, SMA, EMA, BollingerBands } from 'technicalindicators';

export async function calculateAllIndicators(data) {
  const closes = data.map(d => d.close);
  const highs = data.map(d => d.high);
  const lows = data.map(d => d.low);
  const volumes = data.map(d => d.volume);

  const indicators = {};

  try {
    const rsiInput = {
      values: closes,
      period: 14
    };
    indicators.rsi = RSI.calculate(rsiInput);
  } catch (error) {
    indicators.rsi = [];
  }

  try {
    const macdInput = {
      values: closes,
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      SimpleMAOscillator: false,
      SimpleMASignal: false
    };
    const macdResult = MACD.calculate(macdInput);
    indicators.macd = macdResult.map(r => r.MACD);
    indicators.macd_signal = macdResult.map(r => r.signal);
    indicators.macd_histogram = macdResult.map(r => r.histogram);
  } catch (error) {
    indicators.macd = [];
    indicators.macd_signal = [];
    indicators.macd_histogram = [];
  }

  try {
    indicators.sma_20 = SMA.calculate({ values: closes, period: 20 });
    indicators.sma_50 = SMA.calculate({ values: closes, period: 50 });
  } catch (error) {
    indicators.sma_20 = [];
    indicators.sma_50 = [];
  }

  try {
    indicators.ema_12 = EMA.calculate({ values: closes, period: 12 });
    indicators.ema_26 = EMA.calculate({ values: closes, period: 26 });
  } catch (error) {
    indicators.ema_12 = [];
    indicators.ema_26 = [];
  }

  try {
    const bbInput = {
      values: closes,
      period: 20,
      stdDev: 2
    };
    const bbResult = BollingerBands.calculate(bbInput);
    indicators.bb_upper = bbResult.map(r => r.upper);
    indicators.bb_middle = bbResult.map(r => r.middle);
    indicators.bb_lower = bbResult.map(r => r.lower);
  } catch (error) {
    indicators.bb_upper = [];
    indicators.bb_middle = [];
    indicators.bb_lower = [];
  }

  try {
    const window = 20;
    const supportResistance = calculateSupportResistance(highs, lows, window);
    indicators.support_resistance = supportResistance;
  } catch (error) {
    indicators.support_resistance = { resistance: null, support: null };
  }

  try {
    indicators.volume_sma = SMA.calculate({ values: volumes, period: 20 });
  } catch (error) {
    indicators.volume_sma = [];
  }

  return indicators;
}

function calculateSupportResistance(highs, lows, window) {
  if (highs.length < window || lows.length < window) {
    return { resistance: null, support: null };
  }

  const recentHighs = highs.slice(-window);
  const recentLows = lows.slice(-window);

  return {
    resistance: Math.max(...recentHighs),
    support: Math.min(...recentLows)
  };
}
