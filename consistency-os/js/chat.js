/* ════════════════════════════════════════
   ConsistencyOS — AI Coach Chat
   ════════════════════════════════════════ */

let chatHist = [];

function buildCtx() {
  const td  = tStr();
  const rec = getDR(td);
  let stk   = 0;
  for (let i = 0; i < 365; i++) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); const r = appData.days[ds]; if (r && pct(r) >= 60) stk++; else if (i > 0) break; }
  let wt = 0, wd = 0;
  for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); const ds = d.toISOString().slice(0, 10); if (appData.days[ds]) { wt += pct(appData.days[ds]); wd++; } }
  const wa = wd ? Math.round(wt / wd) : 0;
  const tm = (appData.timer?.sessions || []).reduce((a, s) => a + s.duration, 0);
  const days  = Object.values(appData.days);
  const total = days.length;

  $('cctxBody').innerHTML = [
    { l: 'Today',    v: pct(rec) + '%' },
    { l: 'Streak',   v: stk + ' days 🔥' },
    { l: 'Week Avg', v: wa + '%' },
    { l: 'Tracked',  v: total + ' days' },
    { l: 'Study',    v: Math.floor(tm / 60) + 'h ' + tm % 60 + 'm' },
    { l: 'Day Type', v: isSat() ? '🛠 Project' : isSun() ? '📖 Revision' : '⚡ Hustle' },
  ].map(x => `<div class="cctx-item"><span>${x.l}</span><span class="cctxv">${x.v}</span></div>`).join('');

  return {
    todayPct: pct(rec), streak: stk, weekAvg: wa, totalDays: total, totalStudyMins: tm,
    todayDone:    HABITS.filter(h =>  rec[h.id]).map(h => h.name),
    todayMissed:  HABITS.filter(h => !rec[h.id]).map(h => h.name),
    habitRates:   HABITS.map(h => ({ name: h.name, rate: total ? Math.round(days.filter(d => d[h.id]).length / total * 100) : 0 })),
    studySessions: (appData.timer?.sessions || []).length,
    dayType:  isSat() ? 'Project Day' : isSun() ? 'Revision Day' : 'Regular Day',
    userName: getUser()?.name || 'User'
  };
}

function getSP(ctx) {
  return `You are ConsistencyOS AI Coach. Smart, data-driven, direct, motivating.
User: ${ctx.userName} | Today: ${ctx.dayType}
TODAY: ${ctx.todayPct}% | Done: ${ctx.todayDone.join(', ') || 'Nothing yet'} | Missed: ${ctx.todayMissed.join(', ') || 'None'}
STREAK: ${ctx.streak} days | WEEK AVG: ${ctx.weekAvg}% | DAYS TRACKED: ${ctx.totalDays}
STUDY: ${Math.floor(ctx.totalStudyMins / 60)}h ${ctx.totalStudyMins % 60}m (${ctx.studySessions} sessions)
HABITS:\n${ctx.habitRates.map(h => `- ${h.name}: ${h.rate}%`).join('\n')}
SCHEDULE: Mon-Fri = daily habits. Saturday = Project Day (build projects). Sunday = Revision Day (review week).
Keep responses concise, actionable, personal. Use the real data. Max 3-4 sentences usually.`;
}

async function sendChat() {
  const input = $('cInput');
  const msg   = input.value.trim();
  if (!msg) return;
  input.value = '';
  addMsg('user', msg);
  const ctx = buildCtx();
  chatHist.push({ role: 'user', content: msg });
  const btn = $('cSend'); btn.disabled = true;
  const tid = 't_' + Date.now();
  const tel = document.createElement('div');
  tel.className = 'cmsg ai'; tel.id = tid;
  tel.innerHTML = '<div class="cbub"><div class="typing"><div class="tdot"></div><div class="tdot"></div><div class="tdot"></div></div></div>';
  $('cmsgs').appendChild(tel); scrollC();
  try {
    const res  = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, system: getSP(ctx), messages: chatHist.slice(-12) }) });
    const data = await res.json();
    const reply = data.content?.[0]?.text || 'Sorry, try again.';
    document.getElementById(tid)?.remove();
    chatHist.push({ role: 'assistant', content: reply });
    addMsg('ai', reply);
  } catch (e) { document.getElementById(tid)?.remove(); addMsg('ai', 'Connection error. Try again.'); }
  btn.disabled = false;
}

function addMsg(role, text) {
  const c   = $('cmsgs');
  const el  = document.createElement('div');
  el.className = 'cmsg ' + role;
  const t   = new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
  el.innerHTML = `<div class="cbub">${text.replace(/\n/g, '<br>')}</div><div class="ctime">${t}</div>`;
  c.appendChild(el); scrollC();
}

function scrollC()  { const c = $('cmsgs'); c.scrollTop = c.scrollHeight; }
function chatKD(e)  { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } }
function qp(msg)    { $('cInput').value = msg; sendChat(); }
