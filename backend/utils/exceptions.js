/**
 * Exceptions personnalisées pour l'application
 */
export class APIException extends Error {
  constructor(message, statusCode = 500, details = {}) {
    super(message);
    this.name = 'APIException';
    this.status = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends APIException {
  constructor(message, field = null) {
    super(message, 400, { field });
    this.name = 'ValidationError';
  }
}

export class DataFetchError extends APIException {
  constructor(message, symbol = null) {
    super(message, 404, { symbol });
    this.name = 'DataFetchError';
  }
}

export class PredictionError extends APIException {
  constructor(message, symbol = null) {
    super(message, 500, { symbol });
    this.name = 'PredictionError';
  }
}
