export function formatStockQuote(quote) {
  const price = parseFloat(quote.price) || 0;
  const change = parseFloat(quote.change) || 0;
  const changePercent = parseFloat(quote.change_percent) || 0;

  return {
    symbol: quote.symbol || '',
    name: quote.name || quote.symbol || '',
    price: isNaN(price) ? 0 : price,
    change: isNaN(change) ? 0 : change,
    change_percent: isNaN(changePercent) ? 0 : changePercent
  };
}

export function filterValidStocks(quotes) {
  return Object.values(quotes).filter(q => {
    if (!q || q.error) return false;
    if (!q.symbol || q.symbol.startsWith('^')) return false;
    if (q.price === undefined || q.price === null || q.price <= 0) return false;
    return true;
  });
}

export function getTopGainers(quotes, limit = 5) {
  return quotes
    .filter(q => (q.change_percent || 0) > 0)
    .sort((a, b) => (b.change_percent || 0) - (a.change_percent || 0))
    .slice(0, limit)
    .map(formatStockQuote);
}

export function getTopLosers(quotes, limit = 5) {
  const negativeQuotes = quotes.filter(q => (q.change_percent || 0) < 0);
  return negativeQuotes
    .sort((a, b) => (a.change_percent || 0) - (b.change_percent || 0))
    .slice(0, limit)
    .map(formatStockQuote);
}

