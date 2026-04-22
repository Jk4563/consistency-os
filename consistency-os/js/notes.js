/* ════════════════════════════════════════
   ConsistencyOS — Notes System
   ════════════════════════════════════════ */

let activeNbId   = null;
let editingNoteId = null;
let selEmoji     = '📔';

function initDefaultNbs() {
  if (!appData.notebooks.length) {
    appData.notebooks = [
      { id: 'nb1', name: 'Important Topics',    emoji: '📚', created: Date.now() },
      { id: 'nb2', name: 'Motivational Quotes', emoji: '💡', created: Date.now() },
      { id: 'nb3', name: 'References & Links',  emoji: '🔗', created: Date.now() },
      { id: 'nb4', name: 'Project Ideas',       emoji: '🛠', created: Date.now() },
    ];
    saveData(appData);
    renderNbs();
  }
}

// ── Render notebooks sidebar ──
function renderNbs() {
  const el = $('nbList'); if (!el) return;
  el.innerHTML = appData.notebooks.map(nb => {
    const count = (appData.notes[nb.id] || []).length;
    return `<div class="nb-item${activeNbId === nb.id ? ' active' : ''}" onclick="openNb('${nb.id}')">
      <div class="nb-item-l"><div class="nb-emoji">${nb.emoji}</div><div><div class="nb-name">${nb.name}</div><div class="nb-count">${count} note${count !== 1 ? 's' : ''}</div></div></div>
      <button class="nb-del" onclick="delNb('${nb.id}',event)">✕</button>
    </div>`;
  }).join('');
}

function openNb(id) {
  activeNbId = id;
  renderNbs();
  const nb = appData.notebooks.find(n => n.id === id);
  if (!nb) return;
  const notes = appData.notes[id] || [];
  const notesEl = $('notesEditor');
  notesEl.innerHTML = `
    <div class="ne-hd">
      <div><div class="ne-title">${nb.emoji} ${nb.name}</div><div class="ne-sub">${notes.length} note${notes.length !== 1 ? 's' : ''}</div></div>
      <button class="ne-add-btn" onclick="openNoteModal()">+ New Note</button>
    </div>
    <div class="notes-list" id="notesList"></div>`;
  renderNotesList(id);
}

function renderNotesList(nbId) {
  const c = $('notesList'); if (!c) return;
  const notes = appData.notes[nbId] || [];
  if (!notes.length) { c.innerHTML = '<div class="ne-empty"><div class="eico">✏️</div><p>No notes yet. Create your first one!</p></div>'; return; }
  c.innerHTML = notes.map((n, i) => {
    const date  = new Date(n.ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const tags  = n.tags ? n.tags.split(',').map(t => `<span class="ni-tag">${t.trim()}</span>`).join('') : '';
    const body  = n.body ? (n.body.length > 200 ? n.body.slice(0, 200) + '…' : n.body) : '';
    return `<div class="note-item">
      <div class="ni-hd"><div class="ni-title">${n.title}</div><div class="ni-actions"><button class="ni-btn" onclick="editNote(${i})">✏️</button><button class="ni-btn" onclick="deleteNote(${i})">🗑</button></div></div>
      ${body ? `<div class="ni-body">${body}</div>` : ''}
      <div class="ni-footer"><div class="ni-tags">${tags}</div><span>${date}</span></div>
    </div>`;
  }).join('');
}

// ── Notebook form ──
function showNbForm() {
  $('nb-new-form').classList.remove('hidden');
  selEmoji = '📔';
  const row = $('emojiRow');
  row.innerHTML = EMOJIS.map(e => `<div class="emoji-opt${e === selEmoji ? ' sel' : ''}" onclick="pickEmoji('${e}',this)">${e}</div>`).join('');
  setTimeout(() => $('nbNameIn').focus(), 50);
}

function hideNbForm() { $('nb-new-form').classList.add('hidden'); $('nbNameIn').value = ''; }

function pickEmoji(e, el) {
  selEmoji = e;
  document.querySelectorAll('.emoji-opt').forEach(x => x.classList.remove('sel'));
  el.classList.add('sel');
}

function saveNb() {
  const name = $('nbNameIn').value.trim();
  if (!name) return;
  const nb = { id: 'nb_' + Date.now(), name, emoji: selEmoji, created: Date.now() };
  appData.notebooks.push(nb);
  appData.notes[nb.id] = [];
  saveData(appData); hideNbForm(); renderNbs();
}

function delNb(id, e) {
  e.stopPropagation();
  if (!confirm('Delete this notebook and all its notes?')) return;
  appData.notebooks = appData.notebooks.filter(n => n.id !== id);
  delete appData.notes[id];
  if (activeNbId === id) { activeNbId = null; $('notesEditor').innerHTML = '<div class="ne-empty"><div class="eico">📔</div><p>Select a notebook.</p></div>'; }
  saveData(appData); renderNbs();
}

// ── Note modal ──
function openNoteModal(noteId = null) {
  editingNoteId = noteId;
  $('modalTitle').textContent = noteId !== null ? 'Edit Note' : 'New Note';
  if (noteId !== null) {
    const n = (appData.notes[activeNbId] || [])[noteId];
    $('mNoteTitle').value = n.title || '';
    $('mNoteBody').value  = n.body  || '';
    $('mNoteTags').value  = n.tags  || '';
  } else {
    $('mNoteTitle').value = '';
    $('mNoteBody').value  = '';
    $('mNoteTags').value  = '';
  }
  $('noteModal').classList.remove('hidden');
  setTimeout(() => $('mNoteTitle').focus(), 100);
}

function editNote(i)   { openNoteModal(i); }

function saveNote() {
  const title = $('mNoteTitle').value.trim() || 'Untitled';
  const body  = $('mNoteBody').value.trim();
  const tags  = $('mNoteTags').value.trim();
  if (!appData.notes[activeNbId]) appData.notes[activeNbId] = [];
  if (editingNoteId !== null) {
    const n = appData.notes[activeNbId][editingNoteId];
    n.title = title; n.body = body; n.tags = tags; n.edited = Date.now();
  } else {
    appData.notes[activeNbId].push({ id: 'n_' + Date.now(), title, body, tags, ts: Date.now() });
  }
  saveData(appData); closeModal(); renderNotesList(activeNbId); renderNbs();
  // Refresh header count
  if (activeNbId) openNb(activeNbId);
}

function deleteNote(i) {
  if (!confirm('Delete this note?')) return;
  appData.notes[activeNbId].splice(i, 1);
  saveData(appData); renderNotesList(activeNbId); renderNbs();
}

function closeModal() {
  $('noteModal').classList.add('hidden');
  editingNoteId = null;
}
