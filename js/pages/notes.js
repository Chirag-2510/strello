// ═══════════════════════════════════════════
// Strello — Notes Page (Notion-like Editor)
// ═══════════════════════════════════════════

import { showToast } from '../utils/helpers.js';
import { createGraphNode } from '../data-service.js';

// ─── State ───────────────────────────────────────────────────
let allNotes = [];
let currentNote = null;
let saveTimer = null;
let cmdMenuActive = false;
let cmdMenuBlock = null;
let cmdMenuFilter = '';
let cmdMenuSelectedIndex = 0;
let _destroyListeners = [];

// ─── Block Type Config ────────────────────────────────────────
const BLOCK_TYPES = [
  { type: 'paragraph', label: 'Text',          icon: 'type',          desc: 'Start writing with plain text' },
  { type: 'h1',        label: 'Heading 1',     icon: 'heading-1',     desc: 'Big section heading' },
  { type: 'h2',        label: 'Heading 2',     icon: 'heading-2',     desc: 'Medium section heading' },
  { type: 'h3',        label: 'Heading 3',     icon: 'heading-3',     desc: 'Small section heading' },
  { type: 'bullet',    label: 'Bulleted List', icon: 'list',          desc: 'Create a simple bulleted list' },
  { type: 'numbered',  label: 'Numbered List', icon: 'list-ordered',  desc: 'Create a numbered list' },
  { type: 'checkbox',  label: 'To-do',         icon: 'check-square',  desc: 'Track tasks with a checkbox' },
  { type: 'quote',     label: 'Quote',         icon: 'quote',         desc: 'Capture a quote or callout' },
  { type: 'code',      label: 'Code',          icon: 'code-2',        desc: 'Write a code snippet' },
  { type: 'divider',   label: 'Divider',       icon: 'minus',         desc: 'Visually divide content' },
];

const EMOJIS = ['📝','📚','💡','🎯','🧠','✏️','📖','🌟','🔬','🎓','📊','💭','🔑','📌','⚡','🔥','💫','🎨','🚀','💎','🌿','🎵','⭐','🏆','🎉','📐','🧩','🔐','💻','🗒️'];

const COVER_COLORS = [
  '#7F56D9','#15B79E','#F79009','#EE46BC','#2E90FA','#F04438',
  '#12B76A','#6172F3','#EC4A0A','#0086C9','#099250','#BA24D5',
];

// ─── Utilities ────────────────────────────────────────────────
function uid() { return 'b_' + Math.random().toString(36).slice(2, 9); }

function escapeHtml(t) {
  return (t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatNoteDate(d) {
  if (!d) return '';
  const date = new Date(d), now = new Date(), diff = now - date;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function randomEmoji() {
  return EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
}

function randomCoverColor() {
  return COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)];
}

// ─── API ──────────────────────────────────────────────────────
async function apiFetchNotes() {
  try { const r = await fetch('/api/notes'); return r.ok ? r.json() : []; } catch { return []; }
}
async function apiCreateNote(data) {
  try {
    const r = await fetch('/api/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return r.ok ? r.json() : null;
  } catch { return null; }
}
async function apiUpdateNote(id, data) {
  try {
    const r = await fetch(`/api/notes/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return r.ok ? r.json() : null;
  } catch { return null; }
}
async function apiDeleteNote(id) {
  try { await fetch(`/api/notes/${id}`, { method: 'DELETE' }); return true; } catch { return false; }
}

// ─── Block Rendering ──────────────────────────────────────────
function renderBlock(block) {
  const { id, type, content = '', checked = false } = block;
  const attrs = `data-block-id="${id}" data-block-type="${type}"`;

  if (type === 'divider') {
    return `<div class="ne-block ne-block--divider" ${attrs}><hr class="ne-divider"></div>`;
  }

  const placeholder = {
    paragraph: "Type '/' for commands…", h1: 'Heading 1', h2: 'Heading 2', h3: 'Heading 3',
    bullet: 'List item', numbered: 'List item', quote: 'Empty quote…', code: '// Code here…',
  }[type] || '';

  if (type === 'checkbox') {
    return `
      <div class="ne-block ne-block--checkbox" ${attrs}>
        <label class="ne-checkbox-wrap">
          <input type="checkbox" class="ne-checkbox-input" data-block-id="${id}" ${checked ? 'checked' : ''}>
          <span class="ne-checkbox-custom"></span>
        </label>
        <div class="ne-block__content ne-block__content--checkbox ${checked ? 'ne-content--checked' : ''}"
             contenteditable="true" data-block-id="${id}" data-block-type="checkbox"
             data-placeholder="To-do item">${escapeHtml(content)}</div>
      </div>`;
  }

  const tagMap = { h1:'h1', h2:'h2', h3:'h3', paragraph:'p', bullet:'li', numbered:'li', quote:'blockquote', code:'pre' };
  const tag = tagMap[type] || 'p';
  const cls = `ne-block__content ne-block__content--${type}`;

  const wrap = {
    bullet:   ['<ul class="ne-list ne-list--bullet">', '</ul>'],
    numbered: ['<ol class="ne-list ne-list--numbered">', '</ol>'],
  }[type] || ['', ''];

  return `
    <div class="ne-block ne-block--${type}" ${attrs}>
      ${wrap[0]}<${tag} class="${cls}" contenteditable="true"
        data-block-id="${id}" data-block-type="${type}"
        data-placeholder="${placeholder}">${escapeHtml(content)}</${tag}>${wrap[1]}
    </div>`;
}

// ─── Page Shell ───────────────────────────────────────────────
export async function render() {
  return `
    <div class="notes-page" id="notes-page">
      <!-- Left: Notes list sidebar -->
      <div class="notes-sidebar" id="notes-sidebar">
        <div class="notes-sidebar__header">
          <div class="notes-sidebar__title">
            <i data-lucide="file-text" style="width:16px;height:16px;color:var(--accent-primary)"></i>
            Notes
          </div>
          <button class="notes-sidebar__new-btn" id="notes-new-btn" title="New note">
            <i data-lucide="plus" style="width:16px;height:16px"></i>
          </button>
        </div>

        <div class="notes-sidebar__search-wrap">
          <i data-lucide="search" style="width:14px;height:14px;color:var(--text-tertiary)"></i>
          <input class="notes-sidebar__search" id="notes-search" type="text" placeholder="Search notes…">
        </div>

        <div class="notes-sidebar__list" id="notes-list"></div>
      </div>

      <!-- Right: Editor area -->
      <div class="notes-editor-area" id="notes-editor-area">
        <div class="notes-empty" id="notes-empty">
          <div class="notes-empty__icon">📝</div>
          <h2 class="notes-empty__title">Your notes, your way</h2>
          <p class="notes-empty__desc">Capture ideas, lecture notes, and study plans.<br>Type <kbd>/</kbd> inside a note for block commands.</p>
          <button class="btn btn--primary notes-empty__cta" id="notes-empty-create-btn">
            <i data-lucide="plus" style="width:16px;height:16px"></i>
            Create your first note
          </button>
        </div>
      </div>
    </div>`;
}

// ─── Init ─────────────────────────────────────────────────────
export async function init() {
  if (window.lucide) lucide.createIcons();
  allNotes = await apiFetchNotes();
  renderNotesList();

  // Fix page layout
  const pageContent = document.getElementById('page-content');
  if (pageContent) {
    pageContent._prevPadding = pageContent.style.padding;
    pageContent.style.padding = '0';
    pageContent.style.height = 'calc(100vh - var(--header-height))';
    pageContent.style.display = 'flex';
  }

  // Move cmd menu to body so it survives note switching
  const existingMenu = document.getElementById('ne-cmd-menu');
  if (existingMenu && existingMenu.parentElement !== document.body) {
    document.body.appendChild(existingMenu);
  }

  const on = (id, evt, fn) => {
    const el = document.getElementById(id);
    if (el) { el.addEventListener(evt, fn); _destroyListeners.push({ el, evt, fn }); }
  };

  on('notes-new-btn', 'click', createNewNote);
  on('notes-empty-create-btn', 'click', createNewNote);
  on('notes-search', 'input', e => renderNotesList(e.target.value));

  // Click outside to close cmd menu
  const outsideClick = (e) => {
    if (!e.target.closest('#ne-cmd-menu') && !e.target.closest('[contenteditable]')) {
      hideCmdMenu();
    }
  };
  document.addEventListener('click', outsideClick, true);
  _destroyListeners.push({ el: document, evt: 'click', fn: outsideClick, capture: true });
}

export function destroy() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  _destroyListeners.forEach(({ el, evt, fn, capture }) => el.removeEventListener(evt, fn, capture));
  _destroyListeners = [];
  hideCmdMenu();

  // Remove the body-level cmd menu portal
  document.getElementById('ne-cmd-menu')?.remove();

  // Restore page layout
  const pageContent = document.getElementById('page-content');
  if (pageContent) {
    pageContent.style.padding = pageContent._prevPadding || '';
    pageContent.style.height = '';
    pageContent.style.display = '';
  }
}

// ─── Notes List ───────────────────────────────────────────────
function renderNotesList(filter = '') {
  const list = document.getElementById('notes-list');
  if (!list) return;

  let notes = allNotes;
  if (filter) {
    const q = filter.toLowerCase();
    notes = notes.filter(n => (n.title || '').toLowerCase().includes(q));
  }

  if (!notes.length) {
    list.innerHTML = `<div class="notes-sidebar__empty">${filter ? '😕 No notes found' : 'No notes yet — create one!'}</div>`;
    return;
  }

  list.innerHTML = notes.map(note => `
    <div class="notes-sidebar__item ${currentNote?.id === note.id ? 'active' : ''}" data-note-id="${note.id}">
      <span class="notes-sidebar__item-emoji">${note.emoji || '📝'}</span>
      <div class="notes-sidebar__item-body">
        <div class="notes-sidebar__item-title">${escapeHtml(note.title || 'Untitled')}</div>
        <div class="notes-sidebar__item-meta">
          ${note.pinned ? '<span class="notes-pin-badge">📌</span>' : ''}
          <span>${formatNoteDate(note.updated_at)}</span>
        </div>
      </div>
      <button class="notes-sidebar__item-menu" data-note-menu="${note.id}" title="Options">
        <i data-lucide="more-horizontal" style="width:14px;height:14px"></i>
      </button>
    </div>`).join('');

  list.querySelectorAll('.notes-sidebar__item').forEach(item => {
    item.addEventListener('click', e => {
      if (e.target.closest('[data-note-menu]')) return;
      openNote(item.dataset.noteId);
    });
  });

  list.querySelectorAll('[data-note-menu]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      showNoteMenu(btn.dataset.noteMenu, btn);
    });
  });

  if (window.lucide) lucide.createIcons({ nodes: [list] });
}

function showNoteMenu(noteId, anchorEl) {
  document.querySelectorAll('.notes-context-menu').forEach(m => m.remove());

  const note = allNotes.find(n => n.id === noteId);
  if (!note) return;

  const menu = document.createElement('div');
  menu.className = 'notes-context-menu';
  menu.innerHTML = `
    <button class="notes-context-menu__item" data-action="pin">
      <i data-lucide="${note.pinned ? 'pin-off' : 'pin'}" style="width:14px;height:14px"></i>
      ${note.pinned ? 'Unpin' : 'Pin to top'}
    </button>
    <div class="notes-context-menu__divider"></div>
    <button class="notes-context-menu__item notes-context-menu__item--danger" data-action="delete">
      <i data-lucide="trash-2" style="width:14px;height:14px"></i>
      Delete
    </button>`;

  const rect = anchorEl.getBoundingClientRect();
  menu.style.top = `${rect.bottom + 4}px`;
  menu.style.left = `${rect.left - 120}px`;
  document.body.appendChild(menu);
  if (window.lucide) lucide.createIcons({ nodes: [menu] });

  menu.querySelector('[data-action="pin"]')?.addEventListener('click', () => {
    menu.remove();
    togglePin(noteId);
  });
  menu.querySelector('[data-action="delete"]')?.addEventListener('click', () => {
    menu.remove();
    deleteNote(noteId);
  });

  setTimeout(() => {
    const close = e => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', close); } };
    document.addEventListener('click', close);
  }, 0);
}

// ─── Note CRUD Actions ────────────────────────────────────────
async function createNewNote() {
  const cover = randomCoverColor();
  const emoji = randomEmoji();
  const note = await apiCreateNote({
    title: '',
    emoji,
    cover_color: cover,
    blocks: [{ id: uid(), type: 'paragraph', content: '', checked: false }],
  });
  if (!note) { showToast('Error', 'Could not create note', 'error'); return; }
  allNotes.unshift(note);
  renderNotesList();
  openNote(note.id);
  // Auto-focus title
  setTimeout(() => { document.getElementById('ne-title')?.focus(); }, 80);
}

async function deleteNote(id) {
  if (!confirm('Delete this note? This cannot be undone.')) return;
  await apiDeleteNote(id);
  allNotes = allNotes.filter(n => n.id !== id);
  if (currentNote?.id === id) {
    currentNote = null;
    showEmptyState();
  }
  renderNotesList();
  showToast('Deleted', 'Note removed', 'success');
}

async function togglePin(id) {
  const note = allNotes.find(n => n.id === id);
  if (!note) return;
  const updated = await apiUpdateNote(id, { pinned: !note.pinned });
  if (updated) {
    note.pinned = updated.pinned;
    // Re-sort: pinned first
    allNotes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    renderNotesList();
    showToast(note.pinned ? 'Pinned' : 'Unpinned', `Note ${note.pinned ? 'pinned to top' : 'unpinned'}`, 'success');
  }
}

function showEmptyState() {
  const area = document.getElementById('notes-editor-area');
  if (!area) return;
  area.innerHTML = `
    <div class="notes-empty" id="notes-empty">
      <div class="notes-empty__icon">📝</div>
      <h2 class="notes-empty__title">Select a note</h2>
      <p class="notes-empty__desc">Choose a note from the list or create a new one.</p>
      <button class="btn btn--primary notes-empty__cta" id="notes-empty-create-btn">
        <i data-lucide="plus" style="width:16px;height:16px"></i> New Note
      </button>
    </div>`;
  document.getElementById('notes-empty-create-btn')?.addEventListener('click', createNewNote);
  if (window.lucide) lucide.createIcons({ nodes: [area] });
}

// ─── Open & Render Editor ────────────────────────────────────
function openNote(id) {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; performSave(); }

  const note = allNotes.find(n => n.id === id);
  if (!note) return;
  currentNote = note;

  document.querySelectorAll('.notes-sidebar__item').forEach(el => {
    el.classList.toggle('active', el.dataset.noteId === id);
  });

  const area = document.getElementById('notes-editor-area');
  if (!area) return;
  area.innerHTML = buildEditor(note);
  initEditor(note);
  if (window.lucide) lucide.createIcons({ nodes: [area] });
}

function buildEditor(note) {
  const blocks = (note.blocks && note.blocks.length) ? note.blocks : [{ id: uid(), type: 'paragraph', content: '', checked: false }];
  return `
    <div class="notes-editor" id="notes-editor" data-note-id="${note.id}">
      <!-- Cover -->
      <div class="ne-cover" id="ne-cover" style="background:${note.cover_color || '#7F56D9'}">
        <div class="ne-cover-actions">
          <button class="ne-cover-btn" id="ne-change-cover">
            <i data-lucide="image" style="width:14px;height:14px"></i> Change cover
          </button>
        </div>
      </div>

      <!-- Scrollable content -->
      <div class="ne-scroll" id="ne-scroll">
        <div class="ne-content">
          <!-- Page icon + title -->
          <div class="ne-header">
            <button class="ne-emoji-btn" id="ne-emoji" title="Change emoji">${note.emoji || '📝'}</button>
            <div class="ne-title" id="ne-title" contenteditable="true"
                 data-placeholder="Untitled">${escapeHtml(note.title || '')}</div>
          </div>

          <!-- Blocks -->
          <div class="ne-blocks" id="ne-blocks">
            ${blocks.map(b => renderBlock(b)).join('')}
          </div>
        </div>
      </div>

      <!-- Footer with graph button -->
      <div class="ne-footer" id="ne-footer">
        <button class="ne-graph-btn" id="ne-add-to-graph" title="Extract headings and add to Knowledge Graph">
          <i data-lucide="brain" style="width:13px;height:13px"></i>
          Save concepts to Knowledge Graph
        </button>
        <div class="ne-status" id="ne-status">
          <span id="ne-status-icon">☁️</span>
          <span id="ne-status-text">Saved</span>
        </div>
      </div>
    </div>`;
}

function initEditor(note) {
  const titleEl = document.getElementById('ne-title');
  const blocksEl = document.getElementById('ne-blocks');
  const noteId = note.id;

  // Title events
  titleEl?.addEventListener('input', () => scheduleSave(noteId));
  titleEl?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const firstContent = blocksEl?.querySelector('[contenteditable]');
      if (firstContent) { firstContent.focus(); placeCaretAtStart(firstContent); }
    }
  });

  // Emoji button
  document.getElementById('ne-emoji')?.addEventListener('click', showEmojiPicker);

  // Cover change
  document.getElementById('ne-change-cover')?.addEventListener('click', showCoverPicker);

  // Add to graph button
  document.getElementById('ne-add-to-graph')?.addEventListener('click', () => addNoteConceptsToGraph(note));

  // Block events (delegated)
  if (blocksEl) {
    blocksEl.addEventListener('keydown', onBlockKeyDown);
    blocksEl.addEventListener('input', onBlockInput);
    blocksEl.addEventListener('paste', onBlockPaste);
    bindCheckboxes(blocksEl, noteId);
  }
}

// ─── Block Event Handlers ─────────────────────────────────────
function onBlockKeyDown(e) {
  const target = e.target;
  if (!target.closest('.ne-block')) return;
  const noteId = document.getElementById('notes-editor')?.dataset.noteId;
  const blocksEl = document.getElementById('ne-blocks');
  const blockEl = target.closest('.ne-block');

  // Slash cmd navigation
  if (cmdMenuActive) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveCmdSel(1); return; }
    if (e.key === 'ArrowUp')   { e.preventDefault(); moveCmdSel(-1); return; }
    if (e.key === 'Enter')     { e.preventDefault(); selectCmdItem(); return; }
    if (e.key === 'Escape')    { hideCmdMenu(); return; }
  }

  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    hideCmdMenu();
    const newBlock = { id: uid(), type: 'paragraph', content: '', checked: false };
    blockEl.insertAdjacentHTML('afterend', renderBlock(newBlock));
    if (window.lucide) lucide.createIcons({ nodes: [blockEl.nextElementSibling] });
    bindCheckboxes(blocksEl, noteId);
    focusBlock(newBlock.id, 'start');
    scheduleSave(noteId);
    return;
  }

  if (e.key === 'Backspace') {
    const content = target.textContent.trim();
    if (!content && blocksEl && blocksEl.querySelectorAll('.ne-block').length > 1) {
      e.preventDefault();
      hideCmdMenu();
      const prev = blockEl.previousElementSibling;
      const prevContent = prev?.querySelector('[contenteditable]');
      blockEl.remove();
      if (prevContent) { prevContent.focus(); placeCaretAtEnd(prevContent); }
      scheduleSave(noteId);
      return;
    }
    // Update filter if cmd menu is open
    if (cmdMenuActive) {
      setTimeout(() => {
        const slashIdx = target.textContent.lastIndexOf('/');
        if (slashIdx === -1) { hideCmdMenu(); return; }
        cmdMenuFilter = target.textContent.slice(slashIdx + 1);
        updateCmdList();
      }, 0);
    }
  }
}

function onBlockInput(e) {
  const target = e.target;
  if (!target.getAttribute('contenteditable')) return;
  const noteId = document.getElementById('notes-editor')?.dataset.noteId;

  // Defer read so the character is already in the DOM
  setTimeout(() => {
    const text = target.textContent;
    const slashIdx = text.lastIndexOf('/');
    if (slashIdx !== -1) {
      const after = text.slice(slashIdx + 1);
      if (/^\w*$/.test(after)) {
        cmdMenuFilter = after;
        cmdMenuBlock = target;
        showCmdMenu(target);
      } else {
        hideCmdMenu();
      }
    } else {
      hideCmdMenu();
    }
    scheduleSave(noteId);
  }, 0);
}

function onBlockPaste(e) {
  e.preventDefault();
  const text = (e.clipboardData || window.clipboardData).getData('text/plain');
  document.execCommand('insertText', false, text);
}

function bindCheckboxes(blocksEl, noteId) {
  blocksEl?.querySelectorAll('.ne-checkbox-input').forEach(cb => {
    cb.replaceWith(cb.cloneNode(true)); // Remove old listeners
  });
  blocksEl?.querySelectorAll('.ne-checkbox-input').forEach(cb => {
    cb.addEventListener('change', () => {
      const contentEl = blocksEl.querySelector(`.ne-block__content[data-block-id="${cb.dataset.blockId}"]`);
      contentEl?.classList.toggle('ne-content--checked', cb.checked);
      scheduleSave(noteId);
    });
  });
}

// ─── Slash Command Menu ───────────────────────────────────────
function showCmdMenu(blockEl) {
  // Ensure menu is on body (survives note switching)
  let menu = document.getElementById('ne-cmd-menu');
  if (!menu) {
    menu = document.createElement('div');
    menu.id = 'ne-cmd-menu';
    menu.className = 'ne-cmd-menu hidden';
    menu.innerHTML = `<div class="ne-cmd-menu__header"><i data-lucide="zap" style="width:12px;height:12px"></i> Block type</div><div class="ne-cmd-menu__list" id="ne-cmd-list"></div>`;
    document.body.appendChild(menu);
    if (window.lucide) lucide.createIcons({ nodes: [menu] });
  }
  cmdMenuActive = true;
  cmdMenuSelectedIndex = 0;
  updateCmdList();
  positionCmdMenu(blockEl); // position AFTER list is populated
  menu.classList.remove('hidden');
}

function hideCmdMenu() {
  cmdMenuActive = false;
  cmdMenuFilter = '';
  cmdMenuBlock = null;
  document.getElementById('ne-cmd-menu')?.classList.add('hidden');
}

function updateCmdList() {
  const filtered = BLOCK_TYPES.filter(bt =>
    !cmdMenuFilter ||
    bt.label.toLowerCase().includes(cmdMenuFilter.toLowerCase()) ||
    bt.type.toLowerCase().includes(cmdMenuFilter.toLowerCase())
  );

  const list = document.getElementById('ne-cmd-list');
  if (!list) return;
  if (!filtered.length) { hideCmdMenu(); return; }

  list.innerHTML = filtered.map((bt, i) => `
    <div class="ne-cmd-item ${i === cmdMenuSelectedIndex ? 'ne-cmd-item--active' : ''}" data-cmd-type="${bt.type}">
      <div class="ne-cmd-item__icon"><i data-lucide="${bt.icon}" style="width:16px;height:16px"></i></div>
      <div class="ne-cmd-item__text">
        <div class="ne-cmd-item__label">${bt.label}</div>
        <div class="ne-cmd-item__desc">${bt.desc}</div>
      </div>
    </div>`).join('');

  list.querySelectorAll('.ne-cmd-item').forEach((item, i) => {
    // Use mousedown so we can preventDefault BEFORE the blur fires on contenteditable
    item.addEventListener('mousedown', (e) => {
      e.preventDefault(); // Prevent contenteditable from losing focus
    });
    item.addEventListener('mouseenter', () => {
      cmdMenuSelectedIndex = i;
      updateCmdSel();
    });
    item.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      applyBlockType(item.dataset.cmdType);
    });
  });

  if (window.lucide) lucide.createIcons({ nodes: [list] });
}

function updateCmdSel() {
  document.querySelectorAll('.ne-cmd-item').forEach((el, i) => {
    el.classList.toggle('ne-cmd-item--active', i === cmdMenuSelectedIndex);
  });
}

function moveCmdSel(dir) {
  const items = document.querySelectorAll('.ne-cmd-item');
  cmdMenuSelectedIndex = Math.max(0, Math.min(items.length - 1, cmdMenuSelectedIndex + dir));
  updateCmdSel();
  items[cmdMenuSelectedIndex]?.scrollIntoView({ block: 'nearest' });
}

function selectCmdItem() {
  const items = document.querySelectorAll('.ne-cmd-item');
  const active = items[cmdMenuSelectedIndex];
  if (active) applyBlockType(active.dataset.cmdType);
}

function positionCmdMenu(blockEl) {
  const menu = document.getElementById('ne-cmd-menu');
  if (!menu || !blockEl) return;
  const rect = blockEl.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom;
  menu.style.left = `${rect.left}px`;
  menu.style.top = below > 300 ? `${rect.bottom + 4}px` : `${rect.top - 4 - 280}px`;
}

function applyBlockType(type) {
  if (!cmdMenuBlock) return;

  // Capture references before hideCmdMenu clears them
  const targetEl = cmdMenuBlock;
  const blockEl  = targetEl.closest('.ne-block');
  if (!blockEl) return;

  const noteId   = document.getElementById('notes-editor')?.dataset.noteId;
  const blocksEl = document.getElementById('ne-blocks');

  // Strip the /command text — everything after the last '/'
  const rawText    = targetEl.textContent || '';
  const slashIdx   = rawText.lastIndexOf('/');
  const cleanContent = slashIdx !== -1 ? rawText.slice(0, slashIdx).trimEnd() : rawText;

  // Close menu first
  hideCmdMenu();

  const blockId = targetEl.dataset.blockId || uid();

  if (type === 'divider') {
    const nextId = uid();
    const dividerHtml = renderBlock({ id: uid(), type: 'divider', content: '' });
    const nextHtml    = renderBlock({ id: nextId, type: 'paragraph', content: '', checked: false });
    blockEl.outerHTML = dividerHtml + nextHtml;
    setTimeout(() => {
      focusBlock(nextId, 'start');
      if (window.lucide) lucide.createIcons({ nodes: [blocksEl] });
    }, 0);
  } else {
    // Replace block with new type, preserving clean content
    const newHtml = renderBlock({ id: blockId, type, content: cleanContent, checked: false });
    blockEl.outerHTML = newHtml;
    setTimeout(() => {
      focusBlock(blockId, 'end');
      bindCheckboxes(blocksEl, noteId);
      if (window.lucide) lucide.createIcons({ nodes: [blocksEl] });
    }, 0);
  }

  scheduleSave(noteId);
}

// ─── Emoji Picker ─────────────────────────────────────────────
function showEmojiPicker() {
  document.querySelectorAll('.ne-emoji-picker').forEach(p => p.remove());

  const picker = document.createElement('div');
  picker.className = 'ne-emoji-picker';
  picker.innerHTML = EMOJIS.map(e => `<button class="ne-emoji-opt" data-emoji="${e}">${e}</button>`).join('');

  const emojiBtn = document.getElementById('ne-emoji');
  const rect = emojiBtn?.getBoundingClientRect();
  if (rect) {
    picker.style.top  = `${rect.bottom + 6}px`;
    picker.style.left = `${rect.left}px`;
  }
  document.body.appendChild(picker);

  picker.querySelectorAll('.ne-emoji-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const emoji = btn.dataset.emoji;
      const emojiBtn = document.getElementById('ne-emoji');
      if (emojiBtn) emojiBtn.textContent = emoji;
      const noteId = document.getElementById('notes-editor')?.dataset.noteId;
      if (currentNote) currentNote.emoji = emoji;
      const sidebarEmoji = document.querySelector(`[data-note-id="${noteId}"] .notes-sidebar__item-emoji`);
      if (sidebarEmoji) sidebarEmoji.textContent = emoji;
      scheduleSave(noteId);
      picker.remove();
    });
  });

  setTimeout(() => {
    const close = e => { if (!picker.contains(e.target) && e.target !== emojiBtn) { picker.remove(); document.removeEventListener('click', close); } };
    document.addEventListener('click', close);
  }, 0);
}

// ─── Cover Picker ─────────────────────────────────────────────
function showCoverPicker() {
  document.querySelectorAll('.ne-cover-picker').forEach(p => p.remove());

  const picker = document.createElement('div');
  picker.className = 'ne-cover-picker';
  picker.innerHTML = `
    <div class="ne-cover-picker__title">Cover color</div>
    <div class="ne-cover-picker__grid">
      ${COVER_COLORS.map(c => `<button class="ne-cover-swatch" style="background:${c}" data-color="${c}"></button>`).join('')}
    </div>`;

  const btn = document.getElementById('ne-change-cover');
  const rect = btn?.getBoundingClientRect();
  if (rect) {
    picker.style.top  = `${rect.bottom + 6}px`;
    picker.style.left = `${rect.left}px`;
  }
  document.body.appendChild(picker);

  picker.querySelectorAll('.ne-cover-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      const color = swatch.dataset.color;
      document.getElementById('ne-cover').style.background = color;
      const noteId = document.getElementById('notes-editor')?.dataset.noteId;
      if (currentNote) currentNote.cover_color = color;
      scheduleSave(noteId);
      picker.remove();
    });
  });

  setTimeout(() => {
    const close = e => { if (!picker.contains(e.target)) { picker.remove(); document.removeEventListener('click', close); } };
    document.addEventListener('click', close);
  }, 0);
}

// ─── Auto-save ────────────────────────────────────────────────
function scheduleSave(noteId) {
  if (!noteId) return;
  setStatus('saving');
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveTimer = null; performSave(noteId); }, 900);
}

async function performSave(noteId) {
  noteId = noteId || document.getElementById('notes-editor')?.dataset.noteId;
  if (!noteId) return;

  const titleEl  = document.getElementById('ne-title');
  const emojiEl  = document.getElementById('ne-emoji');
  const coverEl  = document.getElementById('ne-cover');
  const blocksEl = document.getElementById('ne-blocks');

  const title      = titleEl?.textContent?.trim() || 'Untitled';
  const emoji      = emojiEl?.textContent?.trim() || '📝';
  const coverColor = coverEl?.style.background || '#7F56D9';
  const blocks     = extractBlocks(blocksEl);

  const updated = await apiUpdateNote(noteId, { title, emoji, blocks, cover_color: coverColor });
  if (updated) {
    const idx = allNotes.findIndex(n => n.id === noteId);
    if (idx !== -1) allNotes[idx] = { ...allNotes[idx], title, emoji, blocks, cover_color: coverColor, updated_at: updated.updated_at };
    if (currentNote?.id === noteId) Object.assign(currentNote, { title, emoji, blocks });

    // Update sidebar without full re-render (keep scroll position)
    const item = document.querySelector(`[data-note-id="${noteId}"]`);
    if (item) {
      const t = item.querySelector('.notes-sidebar__item-title');
      const e = item.querySelector('.notes-sidebar__item-emoji');
      if (t) t.textContent = title || 'Untitled';
      if (e) e.textContent = emoji;
    }
    setStatus('saved');
  } else {
    setStatus('error');
  }
}

function setStatus(status) {
  const icon = document.getElementById('ne-status-icon');
  const text = document.getElementById('ne-status-text');
  if (!icon || !text) return;
  const map = { saving: ['⏳', 'Saving…'], saved: ['☁️', 'Saved'], error: ['⚠️', 'Error saving'] };
  const [i, t] = map[status] || ['☁️', 'Saved'];
  icon.textContent = i;
  text.textContent = t;
}

function extractBlocks(blocksEl) {
  if (!blocksEl) return [];
  return Array.from(blocksEl.querySelectorAll('.ne-block')).map(el => {
    const id   = el.dataset.blockId;
    const type = el.dataset.blockType;
    if (type === 'divider') return { id, type, content: '', checked: false };
    const contentEl = el.querySelector('[contenteditable]');
    if (type === 'checkbox') {
      const cb = el.querySelector('.ne-checkbox-input');
      return { id, type, content: contentEl?.textContent || '', checked: cb?.checked || false };
    }
    return { id, type, content: contentEl?.textContent || '', checked: false };
  });
}

// ─── Notes → Knowledge Graph ─────────────────────────────────
async function addNoteConceptsToGraph(note) {
  const blocksEl = document.getElementById('ne-blocks');
  if (!blocksEl) return;

  const btn = document.getElementById('ne-add-to-graph');
  if (btn) { btn.disabled = true; btn.textContent = 'Adding…'; }

  // Extract concepts from heading blocks and the note title
  const headingsBlocks = Array.from(blocksEl.querySelectorAll('.ne-block--h1, .ne-block--h2, .ne-block--h3'));
  const titles = headingsBlocks.map(el => el.querySelector('[contenteditable]')?.textContent?.trim()).filter(Boolean);

  const titleEl = document.getElementById('ne-title');
  const noteTitle = titleEl?.textContent?.trim();
  if (noteTitle && noteTitle !== 'Untitled') titles.unshift(noteTitle);

  const unique = [...new Set(titles)].slice(0, 10); // max 10 nodes at once

  if (!unique.length) {
    showToast('No Headings Found', 'Add H1/H2/H3 headings or a title to extract as concepts.', 'warning');
    if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="brain" style="width:13px;height:13px"></i> Save concepts to Knowledge Graph'; if (window.lucide) lucide.createIcons({ nodes: [btn] }); }
    return;
  }

  // Ask for subject
  const emojiEl = document.getElementById('ne-emoji');
  const subject = prompt(`Subject for these ${unique.length} concept(s)?\n\n${unique.join(', ')}`, note?.title || 'General');
  if (!subject?.trim()) {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="brain" style="width:13px;height:13px"></i> Save concepts to Knowledge Graph'; if (window.lucide) lucide.createIcons({ nodes: [btn] }); }
    return;
  }

  let created = 0;
  for (const label of unique) {
    try {
      await createGraphNode({ label, subject: subject.trim(), strength: 0.5, definition: `From note: ${note?.title || 'Untitled'}` });
      created++;
    } catch (_) { /* skip duplicates */ }
  }

  showToast('Added to Graph! 🧠', `${created} concept${created !== 1 ? 's' : ''} added to your Knowledge Graph.`, 'success');

  if (btn) {
    btn.textContent = `✅ ${created} concepts added`;
    setTimeout(() => {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i data-lucide="brain" style="width:13px;height:13px"></i> Save concepts to Knowledge Graph'; if (window.lucide) lucide.createIcons({ nodes: [btn] }); }
    }, 2500);
  }
}

// ─── Caret Helpers ────────────────────────────────────────────
function focusBlock(blockId, pos = 'end') {
  const el = document.querySelector(`[contenteditable][data-block-id="${blockId}"]`);
  if (!el) return;
  el.focus();
  pos === 'start' ? placeCaretAtStart(el) : placeCaretAtEnd(el);
}

function placeCaretAtEnd(el) {
  el.focus();
  const range = document.createRange();
  const sel   = window.getSelection();
  range.selectNodeContents(el);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}

function placeCaretAtStart(el) {
  el.focus();
  const range = document.createRange();
  const sel   = window.getSelection();
  range.setStart(el, 0);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}
