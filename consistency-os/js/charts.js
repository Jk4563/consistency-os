/* ════════════════════════════════════════
   ConsistencyOS — Charts
   ════════════════════════════════════════ */

let charts = {};

function mk(id, type, data, opts) {
  if (charts[id]) { try { charts[id].destroy(); } catch (e) {} }
  charts[id] = new Chart(document.getElementById(id), { type, data, options: opts });
  return charts[id];
}

// Base chart options
const BO = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 } } },
    tooltip: { backgroundColor: '#0d1420', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, titleColor: '#d8e8f5', bodyColor: '#7a9ab5' }
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 } } },
    y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 } } }
  }
};

const NO = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0d1420', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', titleColor: '#d8e8f5', bodyColor: '#7a9ab5' } }
};

// ── Weekly Charts ──
function buildWeekly() {
  const labels = [], bar = [];
  for (let i = 6; i >= 0; i--) {
    const d  = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    labels.push(d.toLocaleDateString('en', { weekday: 'short' }));
    bar.push(appData.days[ds] ? pct(appData.days[ds]) : 0);
  }
  mk('wBar', 'bar', {
    labels,
    datasets: [{ data: bar, backgroundColor: bar.map(v => v >= 80 ? 'rgba(0,207,255,0.45)' : v >= 50 ? 'rgba(155,114,245,0.45)' : 'rgba(245,166,35,0.3)'), borderColor: bar.map(v => v >= 80 ? '#00cfff' : v >= 50 ? '#9b72f5' : '#f5a623'), borderWidth: 1, borderRadius: 5 }]
  }, { ...BO, ...NO, scales: { ...BO.scales, y: { ...BO.scales.y, max: 100, ticks: { ...BO.scales.y.ticks, callback: v => v + '%' } } } });

  const pie = HABITS.map(h => {
    let c = 0;
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); if (appData.days[ds]?.[h.id]) c++; }
    return c;
  });
  mk('wPie', 'doughnut', {
    labels: HABITS.map(h => h.name),
    datasets: [{ data: pie, backgroundColor: HABITS.map(h => h.color + '99'), borderColor: HABITS.map(h => h.color), borderWidth: 1 }]
  }, { responsive: true, maintainAspectRatio: false, cutout: '56%', plugins: { legend: { position: 'bottom', labels: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 }, padding: 7 } }, tooltip: { backgroundColor: '#0d1420', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', titleColor: '#d8e8f5', bodyColor: '#7a9ab5' } } });

  mk('wLine', 'line', {
    labels,
    datasets: HABITS.map(h => ({
      label: h.name,
      data: labels.map((_, idx) => { const d = new Date(); d.setDate(d.getDate() - (6 - idx)); const ds = d.toISOString().slice(0, 10); return appData.days[ds]?.[h.id] ? 1 : 0; }),
      borderColor: h.color, backgroundColor: h.color + '18', tension: 0.4, fill: false, pointRadius: 5, pointBackgroundColor: h.color
    }))
  }, { ...BO, scales: { x: { grid: { display: false }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 } } }, y: { min: -0.1, max: 1.2, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 }, callback: v => v === 1 ? '✓' : v === 0 ? '✗' : '' } } } });
}

// ── Monthly Charts ──
function buildMonthly() {
  const y = calMon.getFullYear(), m = calMon.getMonth();
  $('calTitle').textContent = new Date(y, m, 1).toLocaleDateString('en', { month: 'long', year: 'numeric' });
  const dim = new Date(y, m + 1, 0).getDate();
  const labels = [], area = [];
  for (let d = 1; d <= dim; d++) {
    const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    labels.push(d);
    area.push(appData.days[ds] ? pct(appData.days[ds]) : 0);
  }
  mk('mArea', 'line', { labels, datasets: [{ label: '%', data: area, borderColor: '#00cfff', backgroundColor: 'rgba(0,207,255,0.05)', tension: 0.4, fill: true, pointRadius: 2, pointBackgroundColor: '#00cfff' }] }, { ...BO, ...NO, scales: { ...BO.scales, y: { ...BO.scales.y, max: 100, ticks: { ...BO.scales.y.ticks, callback: v => v + '%' } } } });

  const rData = HABITS.map(h => {
    let c = 0, t = 0;
    for (let d = 1; d <= dim; d++) {
      const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (appData.days[ds]) { t++; if (appData.days[ds][h.id]) c++; }
    }
    return t ? Math.round(c / t * 100) : 0;
  });
  mk('mRadar', 'radar', {
    labels: HABITS.map(h => h.icon + ' ' + h.name.split(' ')[0]),
    datasets: [{ label: '%', data: rData, borderColor: '#9b72f5', backgroundColor: 'rgba(155,114,245,0.1)', pointBackgroundColor: '#9b72f5' }]
  }, { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0d1420', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', titleColor: '#d8e8f5', bodyColor: '#7a9ab5' } }, scales: { r: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, angleLines: { color: 'rgba(255,255,255,0.05)' }, pointLabels: { color: '#7a9ab5', font: { family: 'JetBrains Mono', size: 9 } }, ticks: { display: false } } } });
  renderCalendar();
}
