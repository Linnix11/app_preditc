/**
 * Validateurs pour les données d'entrée
 */
import { validationResult, body, param, query } from 'express-validator';

// Pattern pour les symboles boursiers
const SYMBOL_PATTERN = /^[A-Z0-9\^$\.]+$/i;

// Timeframes valides
const VALID_TIMEFRAMES = ['1d', '7d', '30d', '90d', '1y'];

// Périodes valides
const VALID_PERIODS = ['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', '10y', 'ytd', 'max'];

// Intervalles valides
const VALID_INTERVALS = ['1m', '2m', '5m', '15m', '30m', '60m', '90m', '1h', '1d', '5d', '1wk', '1mo', '3mo'];

/**
 * Valide un symbole boursier
 */
export const validateSymbol = (symbol) => {
  if (!symbol || typeof symbol !== 'string') {
    throw new Error('Le symbole ne peut pas être vide');
  }
  
  const trimmed = symbol.trim().toUpperCase();
  
  if (!SYMBOL_PATTERN.test(trimmed)) {
    throw new Error(`Symbole invalide: ${symbol}. Utilisez uniquement des lettres, chiffres et caractères spéciaux autorisés (^, $, .)`);
  }
  
  if (trimmed.length > 10) {
    throw new Error('Le symbole est trop long (max 10 caractères)');
  }
  
  return trimmed;
};

/**
 * Valide un timeframe
 */
export const validateTimeframe = (timeframe) => {
  if (!timeframe || typeof timeframe !== 'string') {
    throw new Error('Le timeframe ne peut pas être vide');
  }
  
  const trimmed = timeframe.toLowerCase().trim();
  
  if (!VALID_TIMEFRAMES.includes(trimmed)) {
    throw new Error(`Timeframe invalide: ${timeframe}. Valeurs acceptées: ${VALID_TIMEFRAMES.join(', ')}`);
  }
  
  return trimmed;
};

/**
 * Valide une période
 */
export const validatePeriod = (period) => {
  if (!period || typeof period !== 'string') {
    throw new Error('La période ne peut pas être vide');
  }
  
  const trimmed = period.toLowerCase().trim();
  
  if (!VALID_PERIODS.includes(trimmed)) {
    throw new Error(`Période invalide: ${period}. Valeurs acceptées: ${VALID_PERIODS.join(', ')}`);
  }
  
  return trimmed;
};

/**
 * Valide un intervalle
 */
export const validateInterval = (interval) => {
  if (!interval || typeof interval !== 'string') {
    throw new Error("L'intervalle ne peut pas être vide");
  }
  
  const trimmed = interval.toLowerCase().trim();
  
  if (!VALID_INTERVALS.includes(trimmed)) {
    throw new Error(`Intervalle invalide: ${interval}. Valeurs acceptées: ${VALID_INTERVALS.join(', ')}`);
  }
  
  return trimmed;
};

/**
 * Valide une limite
 */
export const validateLimit = (limit, min = 1, max = 100) => {
  const num = parseInt(limit, 10);
  
  if (isNaN(num)) {
    throw new Error('La limite doit être un nombre');
  }
  
  if (num < min) {
    throw new Error(`La limite doit être au moins ${min}`);
  }
  
  if (num > max) {
    throw new Error(`La limite ne peut pas dépasser ${max}`);
  }
  
  return num;
};

/**
 * Middleware de validation Express
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Erreur de validation',
      details: errors.array()
    });
  }
  next();
};

// Validateurs Express
export const symbolValidator = param('symbol')
  .trim()
  .isLength({ min: 1, max: 10 })
  .matches(SYMBOL_PATTERN)
  .withMessage('Symbole invalide');

export const timeframeValidator = query('timeframe')
  .optional()
  .isIn(VALID_TIMEFRAMES)
  .withMessage(`Timeframe invalide. Valeurs acceptées: ${VALID_TIMEFRAMES.join(', ')}`);

export const periodValidator = query('period')
  .optional()
  .isIn(VALID_PERIODS)
  .withMessage(`Période invalide. Valeurs acceptées: ${VALID_PERIODS.join(', ')}`);

export const intervalValidator = query('interval')
  .optional()
  .isIn(VALID_INTERVALS)
  .withMessage(`Intervalle invalide. Valeurs acceptées: ${VALID_INTERVALS.join(', ')}`);

export const limitValidator = query('limit')
  .optional()
  .isInt({ min: 1, max: 100 })
  .withMessage('La limite doit être un entier entre 1 et 100');
