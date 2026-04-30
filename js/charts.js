/**
 * charts.js — Chart.js wrappers for price line chart and allocation donut
 * Author: Daksh Parekh
 */

let priceChart = null;
let donutChart = null;

/**
 * Draw or update the price line chart for the given stock and range.
 * @param {string} sym   - Stock symbol e.g. 'AAPL'
 * @param {string} range - Time range e.g. '1D'
 */
function renderPriceChart(sym, range) {
  const h     = historyData[sym][range];
  const up    = h.data[h.data.length - 1] >= h.data[0];
  const line  = up ? '#1D9E75' : '#D85A30';
  const fill  = up ? 'rgba(29,158,117,0.08)' : 'rgba(216,90,48,0.08)';

  const cfg = {
    type: 'line',
    data: {
      labels: h.labels,
      datasets: [{
        label: sym,
        data: h.data,
        borderColor: line,
        backgroundColor: fill,
        fill: true,
        tension: 0.35,
        pointRadius: 0,
        borderWidth: 1.5,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 280 },
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: '#1e2330',
          titleColor: '#7a8399',
          bodyColor: '#e8ecf4',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          callbacks: { label: ctx => `$${ctx.raw.toFixed(2)}` },
        },
      },
      scales: {
        x: {
          ticks: { color: '#7a8399', font: { size: 10 }, maxTicksLimit: 6 },
          grid:  { display: false },
        },
        y: {
          ticks: { color: '#7a8399', font: { size: 10 }, callback: v => `$${v.toFixed(0)}` },
          grid:  { color: 'rgba(255,255,255,0.04)' },
        },
      },
    },
  };

  const canvas = document.getElementById('priceChart');
  if (!priceChart) {
    priceChart = new Chart(canvas, cfg);
  } else {
    priceChart.data.labels                   = h.labels;
    priceChart.data.datasets[0].data         = h.data;
    priceChart.data.datasets[0].label        = sym;
    priceChart.data.datasets[0].borderColor  = line;
    priceChart.data.datasets[0].backgroundColor = fill;
    priceChart.update('active');
  }
}

/**
 * Draw or update the allocation donut chart.
 */
function renderDonut() {
  const total = totalValue();
  const vals  = STOCKS.map(s => parseFloat((prices[s.sym] * s.shares / total * 100).toFixed(1)));
  const cols  = STOCKS.map(s => s.color);

  if (!donutChart) {
    donutChart = new Chart(document.getElementById('donutChart'), {
      type: 'doughnut',
      data: {
        labels:   STOCKS.map(s => s.sym),
        datasets: [{ data: vals, backgroundColor: cols, borderWidth: 0, hoverOffset: 5 }],
      },
      options: {
        responsive:  false,
        cutout:      '68%',
        animation:   { duration: 350 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e2330',
            titleColor: '#7a8399',
            bodyColor:  '#e8ecf4',
            borderColor: 'rgba(255,255,255,0.08)',
            borderWidth: 1,
            callbacks: { label: ctx => `${ctx.label}: ${ctx.raw}%` },
          },
        },
      },
    });
  } else {
    donutChart.data.datasets[0].data = vals;
    donutChart.update('none');
  }

  // Update center label
  document.getElementById('donut-total').textContent = '$' + Math.round(total / 1000) + 'K';

  // Update legend
  document.getElementById('donut-legend').innerHTML = STOCKS.map((s, i) =>
    `<span class="leg-item">
       <span class="leg-sq" style="background:${s.color}"></span>
       ${s.sym} ${vals[i]}%
     </span>`
  ).join('');
}
