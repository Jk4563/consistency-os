/* ════════════════════════════════════════
   ConsistencyOS — Study Timer
   ════════════════════════════════════════ */

const CIRC = 2 * Math.PI * 66;
let tIv = null, tTotal = 0, tLeft = 0, tRunning = false, tSessCount = 0;

function tStart() {
  if (tLeft === 0) {
    const h = parseInt($('tH').value) || 0, m = parseInt($('tM').value) || 0;
    tTotal = h * 3600 + m * 60;
    if (tTotal <= 0) { alert('Set at least 1 minute!'); return; }
    tLeft = tTotal;
  }
  tRunning = true;
  $('tStartBtn').style.display  = 'none';
  $('tPauseBtn').style.display  = 'inline-block';
  $('tmrMode').textContent      = 'RUNNING';
  tIv = setInterval(tTick, 1000);
}

function tPause() {
  clearInterval(tIv); tRunning = false;
  $('tStartBtn').style.display = 'inline-block';
  $('tStartBtn').textContent   = '▶ Resume';
  $('tPauseBtn').style.display = 'none';
  $('tmrMode').textContent     = 'PAUSED';
}

function tReset() {
  clearInterval(tIv); tRunning = false; tLeft = 0;
  $('tStartBtn').style.display  = 'inline-block';
  $('tStartBtn').textContent    = '▶ Start';
  $('tPauseBtn').style.display  = 'none';
  $('tmrMode').textContent      = 'READY';
  $('tDisp').textContent        = fmtT(0);
  $('tLbl').textContent         = 'set & start';
  $('tRing').style.strokeDashoffset = CIRC;
  $('tInsight').innerHTML       = '🎯 Set duration above and press <strong>Start</strong>.';
}

function tTick() {
  tLeft--;
  const prog = 1 - (tLeft / tTotal);
  $('tRing').style.strokeDashoffset = CIRC * (1 - prog);
  $('tDisp').textContent  = fmtT(tLeft);
  $('tLbl').textContent   = `${fmtT(tTotal - tLeft)} elapsed`;
  const p = Math.round(prog * 100);
  if      (p === 25) $('tInsight').innerHTML = '💪 25% done! Stay locked in.';
  else if (p === 50) $('tInsight').innerHTML = "🔥 Halfway! You're in the zone.";
  else if (p === 75) $('tInsight').innerHTML = '⚡ 75% — final stretch!';
  else if (p === 90) $('tInsight').innerHTML = '🏁 Almost done! Last push!';
  if (tLeft <= 0) tComplete();
}

function tComplete() {
  clearInterval(tIv); tRunning = false; tSessCount++;
  if (!appData.timer) appData.timer = { sessions: [] };
  appData.timer.sessions.push({ date: tStr(), duration: Math.floor(tTotal / 60), completed: true, ts: Date.now() });
  saveData(appData);
  $('tmrMode').textContent = 'COMPLETE!';
  $('tDisp').textContent   = '✓ Done!';
  $('tInsight').innerHTML  = `🎉 Session complete! <strong>${fmtT(tTotal)}</strong> logged.`;
  $('tStartBtn').style.display = 'inline-block';
  $('tStartBtn').textContent   = '▶ Start New';
  $('tPauseBtn').style.display = 'none';
  tLeft = 0;
  const sdots = $('sDots'); sdots.innerHTML = '';
  for (let i = 0; i < Math.min(tSessCount, 8); i++) { const d = document.createElement('div'); d.className = 'sdot done'; sdots.appendChild(d); }
  renderSLog(); updateTStats(); updateStats();
  if (window.Notification && Notification.permission === 'granted')
    new Notification('Session Complete! 🎉', { body: `${fmtT(tTotal)} of deep work logged.` });
}

function fmtT(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0
    ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function renderSLog() {
  const td = tStr();
  const ss = (appData.timer?.sessions || []).filter(s => s.date === td).reverse();
  const c  = $('sLog');
  if (!ss.length) { c.innerHTML = '<div style="font-family:JetBrains Mono,monospace;font-size:0.68rem;color:var(--txt3);padding:5px 0">No sessions yet today.</div>'; return; }
  c.innerHTML = ss.map((s, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 9px;background:var(--s2);border-radius:7px;font-size:0.76rem;margin-bottom:4px"><span>Session ${ss.length - i}</span><span style="font-family:JetBrains Mono,monospace;font-size:0.68rem;color:var(--cyan)">${s.duration}m</span></div>`).join('');
}

function updateTStats() {
  const ss   = appData.timer?.sessions || [];
  const total = ss.reduce((a, s) => a + s.duration, 0);
  const days  = [...new Set(ss.map(s => s.date))].length;
  const best  = ss.reduce((a, s) => Math.max(a, s.duration), 0);
  $('ti1').textContent = ss.length;
  $('ti2').textContent = `${Math.floor(total / 60)}h ${total % 60}m`;
  $('ti3').textContent = best ? `${best}m` : '—';
  $('ti4').textContent = days ? `${Math.round(total / days)}m/day` : '0';
  renderSLog();
}

function buildStudyWk() {
  const labels = [], data = [];
  for (let i = 6; i >= 0; i--) {
    const d  = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    labels.push(d.toLocaleDateString('en', { weekday: 'short' }));
    const s = (appData.timer?.sessions || []).filter(x => x.date === ds && x.completed).reduce((a, x) => a + x.duration, 0);
    data.push(Math.round(s / 60 * 10) / 10);
  }
  mk('swChart', 'bar', { labels, datasets: [{ data, backgroundColor: 'rgba(0,207,255,0.3)', borderColor: '#00cfff', borderWidth: 1, borderRadius: 5 }] }, { ...BO, ...NO, scales: { ...BO.scales, y: { ...BO.scales.y, ticks: { ...BO.scales.y.ticks, callback: v => v + 'h' } } } });
}

// Init ring
window.addEventListener('DOMContentLoaded', () => {
  const ring = document.getElementById('tRing');
  if (ring) {
    ring.style.strokeDasharray  = CIRC;
    ring.style.strokeDashoffset = CIRC;
  }
});
