# 📈 Live Stock Market Price Tracker & Portfolio Analysis Dashboard

A fully interactive, browser-based stock market dashboard that tracks a 10-stock portfolio in real time, renders live price charts across multiple timeframes, and displays key portfolio analytics including P&L, beta, and Sharpe ratio.

> Built by **Daksh Parekh** | [LinkedIn](https://www.linkedin.com/in/daksh-parekh-aienthusiast)

---

## 🖥️ Live Demo

Open `index.html` in any modern browser — no build tools, no server required.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Live Ticker Bar** | Scrolling price feed for all 10 stocks, updating every 2 seconds |
| **Portfolio KPIs** | Total value, day's P&L, total return %, portfolio beta, Sharpe ratio |
| **Holdings Table** | Per-position price, daily % change, market value, portfolio weight |
| **Interactive Price Chart** | Click any stock · switch between 1D / 5D / 1M / 3M / YTD |
| **Allocation Donut** | Live portfolio breakdown with colour-coded legend |
| **Stats Panel** | Best/worst performer of the day, 52W high/low, avg volume |
| **Activity Feed** | Recent buy/sell trade log |
| **Responsive Design** | Works on desktop, tablet, and mobile |

---

## 📂 Project Structure

```
stock-dashboard/
├── index.html          # Main HTML shell
├── css/
│   └── style.css       # Dark-theme design system
├── js/
│   ├── data.js         # Stock universe, price simulation, portfolio math
│   ├── charts.js       # Chart.js wrappers (line chart + donut)
│   └── dashboard.js    # UI controller — renders all panels, wires events
└── README.md
```

---

## 🛠️ Tech Stack

- **Vanilla JS (ES6+)** — no frameworks
- **Chart.js 4.4** — price line chart and allocation donut
- **IBM Plex Mono / Sans** — typography
- **Pure CSS** — dark theme, responsive grid, animations
- **HTML5 Canvas** — charts

---

## 📊 Portfolio Composition (Demo Data)

| Symbol | Company | Shares | Avg Cost |
|--------|---------|--------|----------|
| AAPL | Apple Inc. | 15 | $165.30 |
| MSFT | Microsoft Corp. | 8 | $375.00 |
| NVDA | NVIDIA Corp. | 5 | $620.00 |
| GOOGL | Alphabet Inc. | 12 | $155.00 |
| AMZN | Amazon.com | 10 | $178.00 |
| META | Meta Platforms | 6 | $450.00 |
| TSLA | Tesla Inc. | 20 | $195.00 |
| JPM | JPMorgan Chase | 10 | $185.00 |
| V | Visa Inc. | 7 | $255.00 |
| BRK | Berkshire B | 4 | $395.00 |

> **Note:** Prices are simulated using a random-walk model for demo purposes. To connect real data, replace `tickPrices()` in `data.js` with an API call to [Alpha Vantage](https://www.alphavantage.co/), [Yahoo Finance](https://finance.yahoo.com/), or [Polygon.io](https://polygon.io/).

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/stock-market-dashboard.git

# Open in browser (no install needed)
open index.html
```

---

## 🔌 Connecting Real Data (Optional)

To replace simulated prices with live data:

1. Get a free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. In `js/data.js`, replace `tickPrices()` with:

```javascript
async function fetchLivePrices() {
  const API_KEY = 'YOUR_KEY_HERE';
  for (const s of STOCKS) {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${s.sym}&apikey=${API_KEY}`;
    const res  = await fetch(url);
    const json = await res.json();
    const q    = json['Global Quote'];
    if (q) prices[s.sym] = parseFloat(q['05. price']);
  }
}
```

3. Call `fetchLivePrices()` instead of `tickPrices()` in `dashboard.js`

---

## 📈 Key Metrics Explained

- **Portfolio Beta** — Weighted average beta vs S&P 500 (measures market sensitivity)
- **Sharpe Ratio** — Risk-adjusted return: `(annualised return) / (volatility proxy)`
- **Day's P&L** — `(current price − open price) × shares` summed across all positions
- **Total Return** — `(current value − cost basis) / cost basis × 100`

---

## 📄 License

MIT — free to use and modify.

---

*This project was built as part of a data analytics portfolio to demonstrate skills in data visualisation, JavaScript, and financial analysis.*
