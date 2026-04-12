// ═══════════════════════════════════════════
// Strello — Inbox Scanner Page
// ═══════════════════════════════════════════

import { getEmails, getExtractionResult } from '../data-service.js';
import { formatRelativeTime, showToast } from '../utils/helpers.js';

let emailsData = [];
let selectedEmail = null;

function icon(name, size = 16) {
  return `<i data-lucide="${name}" style="width:${size}px;height:${size}px"></i>`;
}

export async function render() {
  emailsData = await getEmails();

  return `
    <div class="page page-enter" id="inbox-page">
      <div class="inbox-layout">
        <!-- Email List Panel -->
        <div class="card card--no-hover inbox-list">
          <div class="inbox-list__header">
            <h3 class="section-title">${icon('mail', 18)} Study Emails</h3>
            <div style="display:flex;gap:var(--sp-2)">
              <button class="btn btn--secondary btn--sm btn--pill" id="sync-gmail-btn">
                ${icon('refresh-cw', 14)} Sync Gmail
              </button>
              <button class="btn btn--primary btn--sm btn--pill" id="scan-all-btn">
                ${icon('zap', 14)} Scan All
              </button>
            </div>
          </div>
          <div class="inbox-list__items" id="email-list">
            ${emailsData.length ? emailsData.map(email => renderEmailItem(email)).join('') : '<div style="padding:var(--sp-6);color:var(--text-tertiary);text-align:center;font-size:var(--fs-sm)">No emails yet.</div>'}
          </div>
        </div>

        <!-- Extraction Results Panel -->
        <div class="inbox-results" id="inbox-results">
          <div class="card card--no-hover" style="height:100%;display:flex;align-items:center;justify-content:center">
            <div class="empty-state">
              <div class="empty-state__icon">${icon('file-text', 48)}</div>
              <div class="empty-state__title">Select an email to scan</div>
              <div class="empty-state__desc">Click on an email with an attachment to extract study notes, concepts, and quiz questions.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderEmailItem(email) {
  return `
    <div class="email-item ${email.scanned ? 'scanned' : ''}" data-email-id="${email.id}" id="email-${email.id}">
      <div class="email-item__icon">${email.scanned ? icon('check-circle', 18) : icon('mail', 18)}</div>
      <div class="email-item__content">
        <div class="email-item__from">${email.sender_name}</div>
        <div class="email-item__subject">${email.subject}</div>
        <div class="email-item__meta">
          <span>${formatRelativeTime(email.email_date)}</span>
          ${email.attachment_name ? `<span class="email-item__attachment">${icon('paperclip', 12)} ${email.attachment_type || 'File'} · ${email.attachment_size || ''}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderExtractionResult(result) {
  return `
    <div class="card card--no-hover extraction-result">
      <div class="extraction-result__header">
        <div>
          <h3 style="margin-bottom:var(--sp-2)">${result.title}</h3>
          <span class="badge badge--purple">${result.subject_tag}</span>
        </div>
        <div style="display:flex;gap:var(--sp-2)">
          <button class="btn btn--primary btn--sm" id="add-all-graph-btn">${icon('brain', 14)} Add All to Graph</button>
        </div>
      </div>

      <!-- Summary -->
      <div style="margin-bottom:var(--sp-6)">
        <h4 style="font-size:var(--fs-sm);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-2)">Summary</h4>
        <p style="font-size:var(--fs-sm);color:var(--text-secondary);line-height:var(--lh-relaxed)">${result.summary}</p>
      </div>

      <!-- Concepts -->
      <div style="margin-bottom:var(--sp-6)">
        <h4 style="font-size:var(--fs-sm);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-3)">Key Concepts (${(result.concepts || []).length})</h4>
        <div class="concepts-grid">
          ${(result.concepts || []).map(c => `<button class="concept-chip" data-concept="${c}">+ ${c}</button>`).join('')}
        </div>
      </div>

      <!-- Definitions -->
      ${result.definitions && Object.keys(result.definitions).length ? `
        <div style="margin-bottom:var(--sp-6)">
          <h4 style="font-size:var(--fs-sm);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-3)">Definitions</h4>
          <div class="accordion" id="definitions-accordion">
            ${Object.entries(result.definitions).map(([concept, definition]) => `
              <div class="accordion__item">
                <button class="accordion__header">
                  <span>${concept}</span>
                  <span class="accordion__icon">▼</span>
                </button>
                <div class="accordion__body">
                  <div class="accordion__content">${definition}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Quiz Questions -->
      ${result.quiz_questions && result.quiz_questions.length ? `
        <div>
          <h4 style="font-size:var(--fs-sm);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-3)">Quiz Questions (${result.quiz_questions.length})</h4>
          <div class="quiz-grid">
            ${result.quiz_questions.map((q, i) => `
              <div class="flip-card" id="quiz-card-${i}">
                <div class="flip-card__inner">
                  <div class="flip-card__front">
                    <div style="font-size:var(--fs-xs);color:var(--text-tertiary);margin-bottom:var(--sp-2)">Question ${i + 1}</div>
                    <p style="font-size:var(--fs-sm);margin-bottom:var(--sp-4)">${q.q}</p>
                    <div style="display:flex;flex-direction:column;gap:var(--sp-2);width:100%;text-align:left">
                      ${q.options.map((opt, j) => `<div style="font-size:var(--fs-xs);padding:var(--sp-1) var(--sp-3);background:var(--bg-primary);border-radius:var(--radius-sm);color:var(--text-secondary)">${String.fromCharCode(65 + j)}) ${opt}</div>`).join('')}
                    </div>
                    <div style="font-size:var(--fs-xs);color:var(--text-tertiary);margin-top:var(--sp-3)">Click to reveal answer</div>
                  </div>
                  <div class="flip-card__back">
                    <div style="font-size:var(--fs-xs);margin-bottom:var(--sp-2)">Answer</div>
                    <div style="font-size:var(--fs-2xl);font-weight:900">${q.answer}</div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

export async function init() {
  document.querySelectorAll('.email-item').forEach(item => {
    item.addEventListener('click', () => selectEmail(item.dataset.emailId));
  });

  document.getElementById('scan-all-btn')?.addEventListener('click', () => {
    const firstUnscanned = emailsData.find(e => !e.scanned);
    if (firstUnscanned) selectEmail(firstUnscanned.id);
    else showToast('All Done', 'All available emails have been scanned!', 'success');
  });

  document.getElementById('sync-gmail-btn')?.addEventListener('click', syncGmail);
}

async function syncGmail() {
  const btn = document.getElementById('sync-gmail-btn');
  if (btn) { btn.disabled = true; btn.innerHTML = `${icon('loader-2', 14)} Syncing…`; }
  if (window.lucide) lucide.createIcons();

  try {
    const res = await fetch('/api/emails/sync', { method: 'POST' });
    const data = await res.json();

    if (res.status === 401) {
      showToast('Not Connected', data.error || 'Please sign in with Google to sync Gmail.', 'warning');
      if (btn) { btn.disabled = false; btn.innerHTML = `${icon('refresh-cw', 14)} Sync Gmail`; if (window.lucide) lucide.createIcons({ nodes: [btn] }); }
      return;
    }

    if (!res.ok) throw new Error(data.error || 'Sync failed');

    if (data.synced === 0) {
      showToast('Already up to date', 'No new emails to import.', 'info');
    } else {
      showToast('Gmail Synced! 📬', `${data.synced} new email${data.synced !== 1 ? 's' : ''} imported.`, 'success');

      // Reload the email list
      emailsData = await getEmails();
      const list = document.getElementById('email-list');
      if (list) {
        list.innerHTML = emailsData.length
          ? emailsData.map(email => renderEmailItem(email)).join('')
          : '<div style="padding:var(--sp-6);color:var(--text-tertiary);text-align:center;font-size:var(--fs-sm)">No emails yet.</div>';
        list.querySelectorAll('.email-item').forEach(item => {
          item.addEventListener('click', () => selectEmail(item.dataset.emailId));
        });
        if (window.lucide) lucide.createIcons({ nodes: [list] });
      }

      // Update sidebar badge
      const unscanned = emailsData.filter(e => !e.scanned).length;
      const badge = document.getElementById('badge-inbox');
      if (badge) { badge.textContent = unscanned; badge.classList.toggle('hidden', unscanned === 0); }
    }
  } catch (err) {
    showToast('Sync Error', err.message, 'error');
  }

  if (btn) { btn.disabled = false; btn.innerHTML = `${icon('refresh-cw', 14)} Sync Gmail`; if (window.lucide) lucide.createIcons({ nodes: [btn] }); }
}

async function selectEmail(emailId) {
  document.querySelectorAll('.email-item').forEach(el => el.classList.remove('active'));
  document.getElementById(`email-${emailId}`)?.classList.add('active');

  const email = emailsData.find(e => e.id === emailId);
  if (!email) return;

  selectedEmail = email;
  const resultsPanel = document.getElementById('inbox-results');

  // Show scanning animation
  resultsPanel.innerHTML = `
    <div class="card card--no-hover" style="height:100%;display:flex;align-items:center;justify-content:center">
      <div style="text-align:center;max-width:400px">
        <div style="margin-bottom:var(--sp-4)">${icon('search', 48)}</div>
        <h3 style="margin-bottom:var(--sp-2)">Extracting Study Notes...</h3>
        <p style="font-size:var(--fs-sm);color:var(--text-secondary);margin-bottom:var(--sp-6)">${email.attachment_name || email.subject}</p>
        <div class="progress-bar" style="margin-bottom:var(--sp-3)">
          <div class="progress-bar__fill" id="scan-progress" style="width:0%;transition:width 2s var(--ease-out)"></div>
        </div>
        <div style="font-size:var(--fs-xs);color:var(--text-tertiary)" id="scan-status">Parsing document...</div>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();

  setTimeout(() => {
    const p = document.getElementById('scan-progress');
    const s = document.getElementById('scan-status');
    if (p) p.style.width = '50%';
    if (s) s.textContent = 'Extracting key concepts...';
  }, 300);

  setTimeout(() => {
    const p = document.getElementById('scan-progress');
    if (p) p.style.width = '100%';
  }, 1200);

  // Fetch extraction result
  const result = await getExtractionResult(emailId);

  setTimeout(() => {
    if (result) {
      resultsPanel.innerHTML = renderExtractionResult(result);
      initResultInteractions();
      if (window.lucide) lucide.createIcons();
      showToast('Extraction Complete', `${(result.concepts || []).length} concepts extracted`, 'success');
    } else {
      resultsPanel.innerHTML = `
        <div class="card card--no-hover" style="height:100%;display:flex;align-items:center;justify-content:center">
          <div class="empty-state">
            <div class="empty-state__icon">${icon('mail', 48)}</div>
            <div class="empty-state__title">${email.subject}</div>
            <div class="empty-state__desc">From: ${email.sender_name}<br>${email.snippet || ''}</div>
          </div>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
    }
  }, 2000);
}

function initResultInteractions() {
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });
  document.querySelectorAll('.accordion__header').forEach(header => {
    header.addEventListener('click', () => header.parentElement.classList.toggle('active'));
  });
  document.querySelectorAll('.concept-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      if (!chip.classList.contains('added')) {
        chip.classList.add('added');
        chip.textContent = `✓ ${chip.dataset.concept}`;
        showToast('Node Added', `"${chip.dataset.concept}" added to knowledge graph`, 'success');
      }
    });
  });
  document.getElementById('add-all-graph-btn')?.addEventListener('click', () => {
    document.querySelectorAll('.concept-chip:not(.added)').forEach(chip => {
      chip.classList.add('added');
      chip.textContent = `✓ ${chip.dataset.concept}`;
    });
    showToast('All Added', 'All concepts added to your knowledge graph', 'success');
  });
}
