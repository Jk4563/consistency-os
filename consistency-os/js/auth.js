/* ════════════════════════════════════════
   ConsistencyOS — Authentication
   Invite-only: only admin can create accounts
   ════════════════════════════════════════ */

// ── User store (localStorage) ──
function getUsers() {
  return JSON.parse(localStorage.getItem(UK) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(UK, JSON.stringify(users));
}

// ── Active session ──
function getUser() {
  return JSON.parse(localStorage.getItem(AK) || 'null');
}

function setUser(u) {
  localStorage.setItem(AK, JSON.stringify(u));
}

// ── App data for current user ──
function loadData() {
  const u = getUser();
  if (!u) return { days: {}, timer: { sessions: [] }, notes: {}, notebooks: [], specials: {}, weeklyReviews: {} };
  const raw = localStorage.getItem(SK + '_' + u.email);
  return raw ? JSON.parse(raw) : { days: {}, timer: { sessions: [] }, notes: {}, notebooks: [], specials: {}, weeklyReviews: {} };
}

function saveData(d) {
  const u = getUser();
  if (!u) return;
  localStorage.setItem(SK + '_' + u.email, JSON.stringify(d));
}

// ── Login ──
function doLogin() {
  const email = document.getElementById('lEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('lPass').value;

  if (!email || !pass) { showErr('lErr', 'Please fill in all fields.'); return; }

  const users = getUsers();
  const user  = users.find(u => u.email === email && u.pass === pass);

  if (!user) {
    showErr('lErr', 'Incorrect email or password.');
    return;
  }

  // Update lastLogin timestamp
  user.lastLogin = Date.now();
  saveUsers(users);

  setUser({ email: user.email, name: user.name, role: user.role || 'user' });
  window.location.href = 'index.html';
}

// ── Logout ──
function doLogout() {
  localStorage.removeItem(AK);
  window.location.href = 'login.html';
}

// ── Error helper ──
function showErr(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

// ── Helpers ──
const $ = id => document.getElementById(id);
function tStr()  { return new Date().toISOString().slice(0, 10); }
function dow()   { return new Date().getDay(); }
function isSat() { return dow() === 6; }
function isSun() { return dow() === 0; }
function pct(rec) {
  if (!rec) return 0;
  return Math.round(HABITS.filter(h => rec[h.id]).length / HABITS.length * 100);
}
function getDR(ds) {
  if (!appData.days[ds]) {
    appData.days[ds] = {};
    HABITS.forEach(h => appData.days[ds][h.id] = false);
  }
  return appData.days[ds];
}
