/**
 * dashboard.js — UI controller: renders all panels and wires up interactions
 * Author: Daksh Parekh
 *
 * Key features:
 *  - Live ticker scrolling with price/change for all 10 stocks
 *  - Portfolio summary KPI cards (value, P&L, return %, beta, sharpe)
 *  - Holdings table with per-position metrics
 *  - Interactive price chart (10 stocks × 5 timeframes)
 *  - Allocation donut chart with live weights
 *  - Stats panel (best/worst performers, 52W high/low, beta)
 *  - Recent activity feed
 *  - Prices update every 2 seconds via random-walk simulation
 */

/* ── Helpers ─────────────────────────────────────────────── */

const fmt  = (n, d = 2) => n.toFixed(d);
const fmtUSD = n => n >= 1e6
  ? '$' + (n / 1e6).toFixed(2) + 'M'
  : '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ── State ───────────────────────────────────────────────── */

let activeSym   = 'AAPL';
let activeRange = '1D';

/* ── Clock ───────────────────────────────────────────────── */

function updateClock() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  document.getElementById('clock').textContent =
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} EDT`;
}

/* ── Ticker ──────────────────────────────────────────────── */

function renderTicker() {
  const items = [...STOCKS, ...STOCKS].map(s => {
    const p   = prices[s.sym];
    const d   = p - dayStart[s.sym];
    const pct = (d / dayStart[s.sym]) * 100;
    return `<span class="ticker-item">
      <span class="t-sym">${s.sym}</span>
      <span class="t-price">$${fmt(p)}</span>
      <span class="t-chg ${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : ''}${fmt(pct, 2)}%</span>
    </span>`;
  }).join('');
  document.getElementById('ticker').innerHTML = items;
}

/* ── Metric Cards ────────────────────────────────────────── */

function renderMetrics() {
  const total = totalValue();
  const cost  = totalCost();
  const dayPL = STOCKS.reduce((a, s) => a + (prices[s.sym] - dayStart[s.sym]) * s.shares, 0);
  const ret   = ((total - cost) / cost) * 100;
  const beta  = portfolioBeta();
  const sharpe = (ret / 12) / Math.max(Math.abs(beta), 0.01);

  // Portfolio value
  document.getElementById('m-total').textContent = '$' + Math.round(total).toLocaleString();
  const chg    = total - cost;
  const mchgEl = document.getElementById('m-totalchg');
  mchgEl.textContent = `${chg >= 0 ? '+' : ''}${fmtUSD(chg)} (${fmt(ret, 2)}%)`;
  mchgEl.className   = 'metric-sub ' + (chg >= 0 ? 'up' : 'dn');

  // Day P&L
  const dplEl = document.getElementById('m-daypl');
  dplEl.textContent  = (dayPL >= 0 ? '+' : '') + fmtUSD(dayPL);
  dplEl.style.color  = dayPL >= 0 ? 'var(--green)' : 'var(--red)';
  document.getElementById('m-dayplsub').textContent = `${STOCKS.length} positions`;

  // Total return
  const retEl = document.getElementById('m-ret');
  retEl.textContent = (ret >= 0 ? '+' : '') + fmt(ret, 2) + '%';
  retEl.style.color = ret >= 0 ? 'var(--green)' : 'var(--red)';

  // Beta / Sharpe
  document.getElementById('m-beta').textContent   = fmt(beta, 2);
  document.getElementById('m-sharpe').textContent = `Sharpe: ${fmt(sharpe, 2)}`;
}

/* ── Holdings Table ──────────────────────────────────────── */

function renderHoldings() {
  const total = totalValue();
  document.getElementById('h-count').textContent = `${STOCKS.length} positions`;
  document.getElementById('holdings-body').innerHTML = STOCKS.map(s => {
    const p     = prices[s.sym];
    const val   = p * s.shares;
    const pct   = (p - dayStart[s.sym]) / dayStart[s.sym] * 100;
    const alloc = val / total * 100;
    return `<tr>
      <td class="left">
        <div class="sym-cell">
          <span class="sym-dot" style="background:${s.color}"></span>
          <div>
            <div class="sym-name">${s.sym}</div>
            <div class="sym-full">${s.name}</div>
          </div>
        </div>
      </td>
      <td>$${fmt(p)}</td>
      <td><span class="badge ${pct >= 0 ? 'up' : 'dn'}">${pct >= 0 ? '+' : ''}${fmt(pct, 2)}%</span></td>
      <td>$${Math.round(val).toLocaleString()}</td>
      <td>${fmt(alloc, 1)}%</td>
    </tr>`;
  }).join('');
}

/* ── Stock Selector ──────────────────────────────────────── */

function buildStockSelector() {
  document.getElementById('stock-selector').innerHTML = STOCKS.map(s =>
    `<button class="stk-btn${s.sym === activeSym ? ' active' : ''}" data-sym="${s.sym}">${s.sym}</button>`
  ).join('');

  document.getElementById('stock-selector').addEventListener('click', e => {
    const btn = e.target.closest('.stk-btn');
    if (!btn) return;
    activeSym = btn.dataset.sym;
    document.querySelectorAll('.stk-btn').forEach(b => b.classList.toggle('active', b.dataset.sym === activeSym));
    renderPriceChart(activeSym, activeRange);
  });
}

/* ── Chart Tab Wiring ────────────────────────────────────── */

function wireChartTabs() {
  document.querySelectorAll('.ctab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeRange = btn.dataset.range;
      document.querySelectorAll('.ctab').forEach(b => b.classList.toggle('active', b.dataset.range === activeRange));
      renderPriceChart(activeSym, activeRange);
    });
  });
}

/* ── Stats Panel ─────────────────────────────────────────── */

function renderStats() {
  let best  = STOCKS[0];
  let worst = STOCKS[0];

  STOCKS.forEach(s => {
    const pc  = (prices[s.sym] - dayStart[s.sym]) / dayStart[s.sym];
    const bpc = (prices[best.sym]  - dayStart[best.sym])  / dayStart[best.sym];
    const wpc = (prices[worst.sym] - dayStart[worst.sym]) / dayStart[worst.sym];
    if (pc > bpc)  best  = s;
    if (pc < wpc)  worst = s;
  });

  const bPct = (prices[best.sym]  - dayStart[best.sym])  / dayStart[best.sym]  * 100;
  const wPct = (prices[worst.sym] - dayStart[worst.sym]) / dayStart[worst.sym] * 100;

  document.getElementById('s-best').textContent  = `${best.sym}  +${fmt(bPct, 2)}%`;
  document.getElementById('s-worst').textContent = `${worst.sym} ${fmt(wPct, 2)}%`;

  const ap = prices['AAPL'];
  document.getElementById('s-52h').textContent  = `$${fmt(ap * 1.23, 2)}`;
  document.getElementById('s-52l').textContent  = `$${fmt(ap * 0.74, 2)}`;
  document.getElementById('s-vol').textContent  = '54.2M shares';
  document.getElementById('s-betab').textContent = fmt(portfolioBeta(), 2);
}

/* ── Activity Feed ───────────────────────────────────────── */

function renderActivity() {
  document.getElementById('activity-list').innerHTML = ACTIVITY.map(a => `
    <div class="activity-item">
      <div class="act-icon ${a.type}">${a.type === 'buy' ? 'B' : 'S'}</div>
      <div class="act-body">
        <div class="act-title">${a.type.toUpperCase()} ${a.sym}</div>
        <div class="act-sub">${a.shares} shares · ${a.time} EDT</div>
      </div>
      <div class="act-amount ${a.type}">${a.type === 'buy' ? '+' : '-'}$${(a.shares * a.price).toFixed(0)}</div>
    </div>`
  ).join('');
}

/* ── Full Refresh (called every 2 sec) ───────────────────── */

function fullRefresh() {
  tickPrices();
  renderTicker();
  renderMetrics();
  renderHoldings();
  renderDonut();
  renderStats();
  if (activeRange === '1D') renderPriceChart(activeSym, activeRange);
}

/* ── Bootstrap ───────────────────────────────────────────── */

function init() {
  renderTicker();
  renderMetrics();
  renderHoldings();
  renderStats();
  renderActivity();
  buildStockSelector();
  wireChartTabs();

  // Charts need a slight delay for the canvas to be in the DOM
  requestAnimationFrame(() => {
    renderPriceChart(activeSym, activeRange);
    renderDonut();
  });

  setInterval(updateClock, 1000);
  setInterval(fullRefresh, 2000);
  updateClock();
}

document.addEventListener('DOMContentLoaded', init);
