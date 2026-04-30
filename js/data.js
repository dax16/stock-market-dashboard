/**
 * data.js — Stock universe, portfolio positions, and price simulation
 * Author: Daksh Parekh
 *
 * In a production app, these prices would be fetched from a real API
 * (e.g. Alpha Vantage, Yahoo Finance, Polygon.io).
 * This version uses a realistic random-walk simulation for demo purposes.
 */

const STOCKS = [
  { sym: 'AAPL', name: 'Apple Inc.',      price: 191.24, color: '#378ADD', shares: 15, cost: 165.30, beta: 1.2 },
  { sym: 'MSFT', name: 'Microsoft Corp.', price: 415.80, color: '#1D9E75', shares:  8, cost: 375.00, beta: 0.9 },
  { sym: 'NVDA', name: 'NVIDIA Corp.',    price: 875.35, color: '#D85A30', shares:  5, cost: 620.00, beta: 1.8 },
  { sym: 'GOOGL',name: 'Alphabet Inc.',   price: 172.48, color: '#EF9F27', shares: 12, cost: 155.00, beta: 1.1 },
  { sym: 'AMZN', name: 'Amazon.com',      price: 194.35, color: '#534AB7', shares: 10, cost: 178.00, beta: 1.3 },
  { sym: 'META', name: 'Meta Platforms',  price: 527.62, color: '#D4537E', shares:  6, cost: 450.00, beta: 1.4 },
  { sym: 'TSLA', name: 'Tesla Inc.',      price: 177.58, color: '#639922', shares: 20, cost: 195.00, beta: 2.1 },
  { sym: 'JPM',  name: 'JPMorgan Chase',  price: 208.94, color: '#888780', shares: 10, cost: 185.00, beta: 0.8 },
  { sym: 'V',    name: 'Visa Inc.',       price: 279.22, color: '#0F6E56', shares:  7, cost: 255.00, beta: 0.7 },
  { sym: 'BRK',  name: 'Berkshire B',     price: 412.50, color: '#185FA5', shares:  4, cost: 395.00, beta: 0.6 },
];

/** Live simulated prices (updated every 2 sec) */
const prices     = {};
/** Day-open prices for calculating daily P&L */
const dayStart   = {};
/** Historical OHLC-like price series per stock per range */
const historyData = {};

const RANGES     = ['1D', '5D', '1M', '3M', 'YTD'];
const RANGE_PTS  = { '1D': 78, '5D': 35, '1M': 22, '3M': 66, 'YTD': 90 };

/** Generate a random-walk price series for a given stock and range */
function generateHistory(stock, range) {
  const n    = RANGE_PTS[range];
  const data = [];
  let p      = stock.price * (1 + (Math.random() * 0.2 - 0.15));

  for (let i = 0; i < n; i++) {
    p = p * (1 + (Math.random() * 0.017 - 0.008));
    data.push(parseFloat(p.toFixed(2)));
  }
  data.push(stock.price); // anchor last point to current price

  const labels = [];
  if (range === '1D') {
    for (let i = 0; i <= n; i++) {
      const h = Math.floor(9.5 + i * (6.5 / n));
      const m = Math.floor(((9.5 + i * (6.5 / n)) - h) * 60);
      labels.push(`${h}:${m < 10 ? '0' : ''}${m}`);
    }
  } else {
    for (let i = 0; i <= n; i++) labels.push(`D-${n - i}`);
  }

  return { labels, data };
}

/** Initialise all price data */
function initData() {
  STOCKS.forEach(s => {
    prices[s.sym]   = s.price;
    dayStart[s.sym] = s.price * (1 + (Math.random() * 0.024 - 0.012));
    historyData[s.sym] = {};
    RANGES.forEach(r => {
      historyData[s.sym][r] = generateHistory(s, r);
    });
  });
}

/** Simulate a price tick (random walk, called every 2 seconds) */
function tickPrices() {
  STOCKS.forEach(s => {
    const change   = (Math.random() - 0.495) * 0.0018;
    prices[s.sym]  = parseFloat((prices[s.sym] * (1 + change)).toFixed(2));
    // Append latest price to 1D history
    const h1d = historyData[s.sym]['1D'];
    h1d.data.push(prices[s.sym]);
    h1d.data.shift();
  });
}

/** Compute total portfolio value */
function totalValue() {
  return STOCKS.reduce((acc, s) => acc + prices[s.sym] * s.shares, 0);
}

/** Compute total cost basis */
function totalCost() {
  return STOCKS.reduce((acc, s) => acc + s.cost * s.shares, 0);
}

/** Compute portfolio beta (value-weighted) */
function portfolioBeta() {
  const total = totalValue();
  return STOCKS.reduce((acc, s) => {
    const w = (prices[s.sym] * s.shares) / total;
    return acc + s.beta * w;
  }, 0);
}

/** Recent trades for the activity feed */
const ACTIVITY = [
  { type: 'buy',  sym: 'NVDA', shares: 2, price: 868.50, time: '09:32' },
  { type: 'sell', sym: 'TSLA', shares: 5, price: 182.10, time: '10:15' },
  { type: 'buy',  sym: 'AAPL', shares: 3, price: 189.80, time: '11:04' },
  { type: 'buy',  sym: 'META', shares: 1, price: 521.00, time: '13:22' },
  { type: 'sell', sym: 'JPM',  shares: 2, price: 212.40, time: '14:50' },
];

initData();
