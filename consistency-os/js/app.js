/* ════════════════════════════════════════
   ConsistencyOS — Core App Logic
   ════════════════════════════════════════ */

let appData = {};
let calMon  = new Date();

// ════════════════════════════════════════
// BOOT
// ════════════════════════════════════════
function boot() {
  const user = getUser();
  $('uName').textContent = user.name.split(' ')[0];
  $('uAv').textContent   = user.name[0].toUpperCase();
  appData = loadData();
  if (!appData.timer)        appData.timer        = { sessions: [] };
  if (!appData.notes)        appData.notes        = {};
  if (!appData.notebooks)    appData.notebooks    = [];
  if (!appData.specials)     appData.specials     = {};
  if (!appData.weeklyReviews) appData.weeklyReviews = {};
  if (Object.keys(appData.days).length < 3) seedDemo();
  setDayBadge();
  $('todayDateTxt').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  renderHabits();
  renderSpecialBanner();
  updateStats();
  renderHM();
  renderPBars();
  renderNbs();
  initDefaultNbs();
}

function seedDemo() {
  const t = new Date();
  for (let i = 35; i >= 1; i--) {
    const d  = new Date(t); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (!appData.days[ds]) {
      appData.days[ds] = {};
      HABITS.forEach(h => appData.days[ds][h.id] = Math.random() > 0.28);
    }
  }
  if (!appData.timer.sessions.length) {
    const ss = [];
    for (let i = 20; i >= 1; i--) {
      const d  = new Date(t); d.setDate(d.getDate() - i);
      const ds = d.toISOString().slice(0, 10);
      const c  = Math.floor(Math.random() * 3) + 1;
      for (let s = 0; s < c; s++) ss.push({ date: ds, duration: Math.floor(Math.random() * 90) + 30, completed: true, ts: Date.now() });
    }
    appData.timer.sessions = ss;
  }
  saveData(appData);
}

// ════════════════════════════════════════
// DAY BADGE
// ════════════════════════════════════════
function setDayBadge() {
  const b = $('dayBadge');
  if (isSat())      { b.className = 'day-badge project';  b.textContent = '🛠 Project Day'; }
  else if (isSun()) { b.className = 'day-badge revision'; b.textContent = '📖 Revision Day'; }
  else              { b.className = 'day-badge normal';   b.textContent = '⚡ Hustle Day'; }
}

// ════════════════════════════════════════
// SPECIAL BANNER
// ════════════════════════════════════════
function renderSpecialBanner() {
  const c = $('specialBanner'); c.innerHTML = '';
  if (!isSat() && !isSun()) return;
  const td = tStr();
  if (!appData.specials[td]) appData.specials[td] = { tasks: {} };
  const tasks = isSat() ? SAT_TASKS : SUN_TASKS;
  const cls   = isSat() ? 'project' : 'revision';
  const title = isSat() ? '🛠 Saturday — Project Day' : '📖 Sunday — Revision Day';
  const sub   = isSat() ? 'No regular habits today. Build something meaningful.' : 'Review everything from the week. Consolidate knowledge.';
  const taskHtml = tasks.map((t, i) => {
    const done = appData.specials[td].tasks[i] || false;
    return `<div class="sb-task${done ? ' done' : ''}" onclick="toggleSpecial(${i})"><div class="sb-check">${done ? '✓' : ''}</div><span>${t}</span></div>`;
  }).join('');
  c.innerHTML = `<div class="special-banner ${cls}"><div class="sb-info"><h3>${title}</h3><p>${sub}</p></div><div class="sb-tasks">${taskHtml}</div></div>`;
}

function toggleSpecial(i) {
  const td = tStr();
  if (!appData.specials[td]) appData.specials[td] = { tasks: {} };
  appData.specials[td].tasks[i] = !appData.specials[td].tasks[i];
  saveData(appData); renderSpecialBanner();
}

// ════════════════════════════════════════
// HABITS
// ════════════════════════════════════════
function renderHabits() {
  const td  = tStr(); const rec = getDR(td);
  const g   = $('habitGrid'); g.innerHTML = '';
  if (isSat() || isSun()) {
    g.innerHTML = `<div style="grid-column:1/-1;background:var(--s1);border:1px solid var(--b1);border-radius:var(--r);padding:1.2rem;text-align:center;color:var(--txt2);font-size:0.82rem">
      <div style="font-size:1.5rem;margin-bottom:6px">${isSat() ? '🛠' : '📖'}</div>
      ${isSat() ? 'Today is <strong>Project Day</strong> — work on your tasks above instead of daily habits.' : 'Today is <strong>Revision Day</strong> — focus on reviewing the week above.'}
      <div style="margin-top:10px;font-family:JetBrains Mono,monospace;font-size:0.6rem;color:var(--txt3)">Regular habits resume Monday.</div>
    </div>`;
    return;
  }
  HABITS.forEach(h => {
    const done = rec[h.id]; const stk = hStreak(h.id);
    const c = document.createElement('div');
    c.className = 'hc' + (done ? ' done' : '');
    c.style.cssText = `--hcc:${h.color};--hccbg:${h.bg}`;
    c.innerHTML = `<div class="hctop"><div class="hicon">${h.icon}</div><label class="tgl"><input type="checkbox" ${done ? 'checked' : ''} data-id="${h.id}"/><span class="tsl"></span></label></div><div class="hname">${h.name}</div><div class="hsub mono">${h.sub}</div>${stk > 0 ? `<div class="hstk">🔥 ${stk} day streak</div>` : ''}`;
    c.querySelector('input').addEventListener('change', e => {
      rec[h.id] = e.target.checked;
      saveData(appData); renderHabits(); updateStats(); renderHM(); renderPBars();
    });
    g.appendChild(c);
  });
}

function hStreak(hid) {
  let s = 0;
  for (let i = 0; i < 365; i++) {
    const d  = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (appData.days[ds]?.[hid]) s++; else break;
  }
  return s;
}

// ════════════════════════════════════════
// STATS
// ════════════════════════════════════════
function updateStats() {
  const td  = tStr(); const rec = getDR(td);
  const done = HABITS.filter(h => rec[h.id]).length;
  $('s1').textContent  = pct(rec) + '%';
  $('s1b').textContent = `${done}/${HABITS.length} done`;

  let stk = 0;
  for (let i = 0; i < 365; i++) {
    const d  = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const r  = appData.days[ds];
    if (r && pct(r) >= 60) stk++; else if (i > 0) break;
  }
  $('s2').textContent  = stk;
  $('topStreak').textContent = stk;

  let wt = 0, wd = 0;
  for (let i = 0; i < 7; i++) {
    const d  = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (appData.days[ds]) { wt += pct(appData.days[ds]); wd++; }
  }
  $('s3').textContent = wd ? Math.round(wt / wd) + '%' : '0%';

  const tm = (appData.timer?.sessions || []).filter(s => s.date === td).reduce((a, s) => a + s.duration, 0);
  $('s4').textContent = tm >= 60 ? `${Math.floor(tm / 60)}h ${tm % 60}m` : `${tm}m`;
}

// ════════════════════════════════════════
// HEATMAP
// ════════════════════════════════════════
function renderHM() {
  const g = $('hmGrid'); g.innerHTML = '';
  const start = new Date(); start.setDate(start.getDate() - 27);
  for (let p = 0; p < start.getDay(); p++) { const e = document.createElement('div'); e.className = 'hmc'; g.appendChild(e); }
  for (let i = 0; i < 28; i++) {
    const d  = new Date(start); d.setDate(d.getDate() + i);
    const ds = d.toISOString().slice(0, 10);
    const r  = appData.days[ds]; const p2 = r ? pct(r) : 0;
    const lv = p2 === 0 ? 0 : p2 < 40 ? 1 : p2 < 70 ? 2 : p2 < 100 ? 3 : 4;
    const el = document.createElement('div'); el.className = 'hmc'; el.dataset.l = lv;
    el.textContent = d.getDate();
    el.title = `${d.toLocaleDateString('en', { month: 'short', day: 'numeric' })}: ${p2}%`;
    g.appendChild(el);
  }
}

// ════════════════════════════════════════
// PROGRESS BARS
// ════════════════════════════════════════
function renderPBars() {
  const c = $('pbars'); c.innerHTML = '';
  const days = Object.values(appData.days); if (!days.length) return;
  HABITS.forEach(h => {
    const d  = days.filter(x => x[h.id]).length;
    const p2 = Math.round(d / days.length * 100);
    c.innerHTML += `<div class="pi"><div class="pr"><span class="pn">${h.icon} ${h.name}</span><span class="pp">${p2}% (${d}/${days.length})</span></div><div class="pt"><div class="pf" style="width:${p2}%;background:${h.color};box-shadow:0 0 5px ${h.color}55"></div></div></div>`;
  });
}

// ════════════════════════════════════════
// CALENDAR
// ════════════════════════════════════════
function renderCalendar() {
  const y  = calMon.getFullYear(), m = calMon.getMonth();
  const td = tStr(); const dim = new Date(y, m + 1, 0).getDate(); const fd = new Date(y, m, 1).getDay();
  const g  = $('calGrid'); g.innerHTML = '';
  for (let i = 0; i < fd; i++) { const e = document.createElement('div'); e.className = 'cal-c empty'; g.appendChild(e); }
  for (let d = 1; d <= dim; d++) {
    const ds   = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isFut = ds > td;
    const rec  = appData.days[ds];
    const dow2 = new Date(ds).getDay();
    const el   = document.createElement('div');
    el.className = 'cal-c' + (ds === td ? ' today' : '') + (isFut ? ' future' : '') + (dow2 === 6 ? ' sat' : dow2 === 0 ? ' sun' : '');
    if (isFut) el.style.opacity = '0.3';
    el.innerHTML = `<span style="font-family:JetBrains Mono,monospace;font-size:0.62rem;color:${ds === td ? 'var(--cyan)' : 'var(--txt3)'}">${d}</span>`;
    if (dow2 === 6) { const b = document.createElement('div'); b.style.cssText = 'font-size:0.5rem;color:var(--orange)'; b.textContent = '🛠'; el.appendChild(b); }
    else if (dow2 === 0) { const b = document.createElement('div'); b.style.cssText = 'font-size:0.5rem;color:var(--purple)'; b.textContent = '📖'; el.appendChild(b); }
    else if (rec && !isFut) {
      const dots = document.createElement('div'); dots.className = 'cdots';
      HABITS.forEach(h => { const dot = document.createElement('div'); dot.className = 'cdot'; dot.style.background = rec[h.id] ? h.color : 'var(--s5)'; dots.appendChild(dot); });
      el.appendChild(dots);
    }
    g.appendChild(el);
  }
}

function calNav(d) { calMon.setMonth(calMon.getMonth() + d); buildMonthly(); }

// ════════════════════════════════════════
// WEEKLY REVIEW
// ════════════════════════════════════════
function buildWeeklyReview() {
  const t = new Date();
  const doy = t.getDay();
  const lastSun = new Date(t); lastSun.setDate(t.getDate() - (doy === 0 ? 7 : doy));
  const lastMon = new Date(lastSun); lastMon.setDate(lastSun.getDate() - 6);
  $('wrDateRange').textContent = `${lastMon.toLocaleDateString('en', { month: 'short', day: 'numeric' })} — ${lastSun.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`;

  const days = [];
  for (let i = 0; i < 7; i++) { const d = new Date(lastMon); d.setDate(d.getDate() + i); days.push(d.toISOString().slice(0, 10)); }
  const recs = days.map(ds => appData.days[ds]).filter(Boolean);
  if (!recs.length) {
    $('wrGood').innerHTML = '<div class="wr-item"><div class="wr-dot" style="background:var(--txt3)"></div>No data for last week yet.</div>';
    $('wrBad').innerHTML = ''; $('wrNext').innerHTML = ''; return;
  }

  const habAvg = HABITS.map(h => ({ ...h, avg: Math.round(recs.filter(r => r[h.id]).length / recs.length * 100) }));
  const good   = habAvg.filter(h => h.avg >= 70);
  const bad    = habAvg.filter(h => h.avg < 50);
  const scores = recs.map(r => pct(r));
  const weekAvg = Math.round(scores.reduce((a, b) => a + b) / scores.length);

  $('wrGood').innerHTML = (good.length ? good.map(h => `<div class="wr-item"><div class="wr-dot" style="background:var(--green)"></div><span>${h.icon} <strong>${h.name}</strong> — ${h.avg}%</span></div>`).join('') : '<div class="wr-item"><div class="wr-dot" style="background:var(--txt3)"></div>No habit exceeded 70% last week.</div>') + `<div class="wr-item"><div class="wr-dot" style="background:var(--green)"></div><span>Week average: <strong>${weekAvg}%</strong></span></div>`;
  $('wrBad').innerHTML  = bad.length ? bad.map(h => `<div class="wr-item"><div class="wr-dot" style="background:var(--red)"></div><span>${h.icon} <strong>${h.name}</strong> — only ${h.avg}%</span></div>`).join('') : '<div class="wr-item"><div class="wr-dot" style="background:var(--txt3)"></div>All habits above 50% — solid week!</div>';

  const nextItems = [];
  bad.forEach(h => nextItems.push(`Prioritize ${h.name} — schedule it earlier`));
  if (weekAvg < 60) nextItems.push('Set a minimum: complete at least 3 habits daily');
  if (weekAvg >= 80) nextItems.push('Maintain momentum — consider adding a new habit');
  nextItems.push('Review your schedule: are distractions eating your habit time?');
  $('wrNext').innerHTML = nextItems.slice(0, 4).map(t => `<div class="wr-item"><div class="wr-dot" style="background:var(--amber)"></div><span>${t}</span></div>`).join('');

  buildWRCharts(habAvg, days);
}

function buildWRCharts(habAvg) {
  const thisWeekData = HABITS.map(h => {
    let c = 0;
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); if (appData.days[ds]?.[h.id]) c++; }
    return Math.round(c / 7 * 100);
  });
  mk('wrCompChart', 'bar', {
    labels: HABITS.map(h => h.icon + ' ' + h.name.split(' ')[0]),
    datasets: [
      { label: 'Last Week', data: habAvg.map(h => h.avg), backgroundColor: 'rgba(155,114,245,0.35)', borderColor: '#9b72f5', borderWidth: 1, borderRadius: 4 },
      { label: 'This Week', data: thisWeekData, backgroundColor: 'rgba(0,207,255,0.35)', borderColor: '#00cfff', borderWidth: 1, borderRadius: 4 }
    ]
  }, { ...BO, scales: { x: { grid: { display: false }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 } } }, y: { max: 100, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 }, callback: v => v + '%' } } } });

  const wkLabels = [], wkData = [];
  for (let w = 5; w >= 0; w--) {
    let wt2 = 0, wd2 = 0;
    for (let d = 6; d >= 0; d--) { const dd = new Date(); dd.setDate(dd.getDate() - (w * 7 + d)); const ds = dd.toISOString().slice(0, 10); if (appData.days[ds]) { wt2 += pct(appData.days[ds]); wd2++; } }
    wkLabels.push(`W-${w}`); wkData.push(wd2 ? Math.round(wt2 / wd2) : 0);
  }
  mk('wrHabChart', 'line', {
    labels: wkLabels,
    datasets: [{ label: 'Avg %', data: wkData, borderColor: '#f5a623', backgroundColor: 'rgba(245,166,35,0.06)', tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#f5a623' }]
  }, { ...BO, ...NO, scales: { ...BO.scales, y: { ...BO.scales.y, max: 100, ticks: { ...BO.scales.y.ticks, callback: v => v + '%' } } } });
}

async function generateWeeklyReview() {
  const btn = $('wrGenBtn'); btn.disabled = true; btn.innerHTML = '<div class="typing-dots"><div class="td"></div><div class="td"></div><div class="td"></div></div> Generating...';
  $('wrAiBlock').style.display = 'block'; $('wrAiText').innerHTML = '<div class="typing-dots"><div class="td"></div><div class="td"></div><div class="td"></div></div>';

  const t = new Date(); const doy = t.getDay();
  const lastSun = new Date(t); lastSun.setDate(t.getDate() - (doy === 0 ? 7 : doy));
  const lastMon = new Date(lastSun); lastMon.setDate(lastSun.getDate() - 6);
  const days = []; for (let i = 0; i < 7; i++) { const d = new Date(lastMon); d.setDate(d.getDate() + i); days.push(d.toISOString().slice(0, 10)); }
  const recs = days.map(ds => appData.days[ds]).filter(Boolean);
  if (!recs.length) { $('wrAiText').textContent = 'No data available for last week.'; btn.disabled = false; btn.innerHTML = '✨ Generate AI Review'; return; }
  const habStats = HABITS.map(h => ({ name: h.name, pct: Math.round(recs.filter(r => r[h.id]).length / recs.length * 100) }));
  const weekAvg  = Math.round(habStats.reduce((a, h) => a + h.pct, 0) / habStats.length);

  const prompt = `You are a personal consistency coach. Analyze this user's last week data and write a SHORT (4-5 sentences max) coaching note in a direct, motivating tone.\n\nWeek: ${lastMon.toLocaleDateString('en', { month: 'short', day: 'numeric' })} – ${lastSun.toLocaleDateString('en', { month: 'short', day: 'numeric' })}\nOverall avg: ${weekAvg}%\nHabit breakdown:\n${habStats.map(h => `- ${h.name}: ${h.pct}%`).join('\n')}\n\nWrite a personal coaching note that: (1) acknowledges the week honestly, (2) pinpoints the biggest area to fix, (3) gives ONE specific, actionable change for next week. Be direct and specific. No generic advice.`;

  try {
    const res  = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, messages: [{ role: 'user', content: prompt }] }) });
    const data = await res.json();
    $('wrAiText').textContent = data.content?.[0]?.text || 'Could not generate review. Try again.';
  } catch (e) { $('wrAiText').textContent = 'Connection error. Try again.'; }
  btn.disabled = false; btn.innerHTML = '✨ Regenerate';
}

// ════════════════════════════════════════
// INSIGHTS
// ════════════════════════════════════════
function buildInsights() {
  const days = Object.values(appData.days); if (!days.length) return;
  const total = days.length;
  const avgs  = HABITS.map(h => Math.round(days.filter(d => d[h.id]).length / total * 100));
  const best  = HABITS[avgs.indexOf(Math.max(...avgs))];
  const worst = HABITS[avgs.indexOf(Math.min(...avgs))];
  const overallAvg = Math.round(avgs.reduce((a, b) => a + b) / avgs.length);
  let stk = 0;
  for (let i = 0; i < 365; i++) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); const r = appData.days[ds]; if (r && pct(r) >= 60) stk++; else if (i > 0) break; }
  const tm = (appData.timer?.sessions || []).reduce((a, s) => a + s.duration, 0);
  $('icards').innerHTML = [
    { ico: '⭐', c: 'var(--amber)', t: 'Strongest Habit', b: `<strong>${best.icon} ${best.name}</strong> leads at <strong>${Math.max(...avgs)}%</strong> across ${total} days.` },
    { ico: '⚠️', c: 'var(--red)',   t: 'Needs Attention', b: `<strong>${worst.icon} ${worst.name}</strong> lowest at <strong>${Math.min(...avgs)}%</strong>. Focus here for max impact.` },
    { ico: '📊', c: 'var(--cyan)',  t: 'Overall Average', b: `Daily average: <strong>${overallAvg}%</strong>. ${overallAvg >= 80 ? 'Outstanding discipline!' : overallAvg >= 60 ? 'Solid — keep pushing!' : 'Stay consistent for bigger gains.'}` },
    { ico: '🔥', c: 'var(--orange)',t: 'Current Streak',  b: `<strong>${stk}-day streak</strong> (60%+ days). ${stk >= 7 ? "Incredible! Don't stop!" : stk >= 3 ? 'Momentum building!' : 'Chase 7 days straight first.'}` },
    { ico: '⏱', c: 'var(--green)', t: 'Study Sessions',  b: `<strong>${(appData.timer?.sessions || []).length} sessions</strong> → <strong>${Math.floor(tm / 60)}h ${tm % 60}m</strong> of deep work logged.` },
    { ico: '📅', c: 'var(--purple)',t: 'Days Tracked',    b: `<strong>${total} days</strong> recorded. The data compound over time — keep going.` },
  ].map(x => `<div class="icard"><div class="ic-t"><div class="ic-ico" style="background:${x.c}22;color:${x.c}">${x.ico}</div><div class="ic-ttl">${x.t}</div></div><div class="ic-b">${x.b}</div></div>`).join('');

  const wt = Array(7).fill(0), wc = Array(7).fill(0);
  Object.entries(appData.days).forEach(([ds, r]) => { const d = new Date(ds).getDay(); wt[d] += pct(r); wc[d]++; });
  const wa = wt.map((t, i) => wc[i] ? Math.round(t / wc[i]) : 0);
  mk('dowC', 'bar', { labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], datasets: [{ data: wa, backgroundColor: wa.map((v, i) => v === Math.max(...wa) ? 'rgba(31,212,122,0.5)' : 'rgba(31,212,122,0.12)'), borderColor: '#1fd47a', borderWidth: 1, borderRadius: 5 }] }, { ...BO, ...NO, scales: { ...BO.scales, y: { ...BO.scales.y, max: 100, ticks: { ...BO.scales.y.ticks, callback: v => v + '%' } } } });

  const cur   = HABITS.map(h => { let s = 0; for (let i = 0; i < 365; i++) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); if (appData.days[ds]?.[h.id]) s++; else break; } return s; });
  const best2 = HABITS.map(h => { let b = 0, c = 0; Object.keys(appData.days).sort().forEach(ds => { if (appData.days[ds][h.id]) { c++; b = Math.max(b, c); } else c = 0; }); return b; });
  mk('stkC', 'bar', { labels: HABITS.map(h => h.icon), datasets: [{ label: 'Current', data: cur, backgroundColor: 'rgba(0,207,255,0.35)', borderColor: '#00cfff', borderWidth: 1, borderRadius: 3 }, { label: 'Best', data: best2, backgroundColor: 'rgba(245,166,35,0.25)', borderColor: '#f5a623', borderWidth: 1, borderRadius: 3 }] }, { ...BO, scales: { x: { grid: { display: false }, ticks: { color: '#3d5570', font: { size: 13 } } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#3d5570', font: { family: 'JetBrains Mono', size: 9 } } } } });
  buildDHM();
}

function buildDHM() {
  const c = $('dhm');
  let html = '<table><tr><th style="text-align:left;padding:3px 7px;color:var(--txt3)">Habit</th>';
  for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); html += `<th>${d.getDate()}</th>`; }
  html += '</tr>';
  HABITS.forEach(h => {
    html += `<tr><td class="hl">${h.icon} ${h.name.split(' ')[0]}</td>`;
    for (let i = 29; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); const done = appData.days[ds]?.[h.id]; html += `<td><div class="dhc" style="background:${done ? h.color + 'bb' : 'var(--s3)'}"></div></td>`; }
    html += '</tr>';
  });
  c.innerHTML = html + '</table>';
}

// ════════════════════════════════════════
// TAB NAVIGATION
// ════════════════════════════════════════
function goTab(name, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('.nbtn').forEach(b => b.classList.remove('on'));
  $('view-' + name).classList.add('on');
  btn.classList.add('on');
  if (name === 'weekly')   buildWeekly();
  if (name === 'monthly')  buildMonthly();
  if (name === 'timer')    { buildStudyWk(); updateTStats(); }
  if (name === 'insights') buildInsights();
  if (name === 'review')   buildWeeklyReview();
  if (name === 'chat')     buildCtx();
}
