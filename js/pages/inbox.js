// ═══════════════════════════════════════════
// ScholarSync — Inbox Scanner Page
// ═══════════════════════════════════════════

import { emails, extractionResults } from '../mock-data.js';
import { formatRelativeTime, getSubjectTag, showToast } from '../utils/helpers.js';

let selectedEmail = null;
let scanningInProgress = false;

export function render() {
  return `
    <div class="page page-enter" id="inbox-page">
      <div class="inbox-layout">
        <!-- Email List Panel -->
        <div class="card card--no-hover inbox-list">
          <div class="inbox-list__header">
            <h3 class="section-title">📬 Study Emails</h3>
            <button class="btn btn--primary btn--sm btn--pill" id="scan-all-btn">
              ⚡ Scan All
            </button>
          </div>
          <div class="inbox-list__items" id="email-list">
            ${emails.map(email => renderEmailItem(email)).join('')}
          </div>
        </div>

        <!-- Extraction Results Panel -->
        <div class="inbox-results" id="inbox-results">
          <div class="card card--no-hover" style="height:100%;display:flex;align-items:center;justify-content:center">
            <div class="empty-state">
              <div class="empty-state__icon">📄</div>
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
      <div class="email-item__icon">${email.scanned ? '✅' : '📧'}</div>
      <div class="email-item__content">
        <div class="email-item__from">${email.from}</div>
        <div class="email-item__subject">${email.subject}</div>
        <div class="email-item__meta">
          <span>${formatRelativeTime(email.date)}</span>
          ${email.attachment ? `
            <span class="email-item__attachment">📎 ${email.attachment.type} · ${email.attachment.size}</span>
          ` : ''}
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
          ${getSubjectTag(result.subject_tag)}
        </div>
        <div style="display:flex;gap:var(--sp-2)">
          <button class="btn btn--primary btn--sm" id="add-all-graph-btn">🧠 Add All to Graph</button>
          <button class="btn btn--secondary btn--sm">📤 Export</button>
        </div>
      </div>

      <!-- Summary -->
      <div style="margin-bottom:var(--sp-6)">
        <h4 style="font-size:var(--fs-sm);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-2)">Summary</h4>
        <p style="font-size:var(--fs-sm);color:var(--text-secondary);line-height:var(--lh-relaxed)">${result.summary}</p>
      </div>

      <!-- Concepts -->
      <div style="margin-bottom:var(--sp-6)">
        <h4 style="font-size:var(--fs-sm);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-3)">Key Concepts (${result.concepts.length})</h4>
        <div class="concepts-grid">
          ${result.concepts.map(c => `
            <button class="concept-chip" data-concept="${c}">+ ${c}</button>
          `).join('')}
        </div>
      </div>

      <!-- Definitions -->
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

      <!-- Quiz Questions -->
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
                    ${q.options.map((opt, j) => `
                      <div style="font-size:var(--fs-xs);padding:var(--sp-1) var(--sp-3);background:var(--bg-primary);border-radius:var(--radius-sm);color:var(--text-secondary)">
                        ${String.fromCharCode(65 + j)}) ${opt}
                      </div>
                    `).join('')}
                  </div>
                  <div style="font-size:var(--fs-xs);color:var(--text-tertiary);margin-top:var(--sp-3)">Click to reveal answer</div>
                </div>
                <div class="flip-card__back">
                  <div style="font-size:var(--fs-xs);margin-bottom:var(--sp-2)">Answer</div>
                  <div style="font-size:var(--fs-2xl);font-weight:900">${q.answer}</div>
                  <div style="font-size:var(--fs-sm);margin-top:var(--sp-2)">${q.options[q.answer.charCodeAt(0) - 65]}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderScanningView(email) {
  return `
    <div class="card card--no-hover" style="height:100%;display:flex;align-items:center;justify-content:center">
      <div style="text-align:center;max-width:400px">
        <div style="font-size:3rem;margin-bottom:var(--sp-4);animation: float 1.5s ease-in-out infinite">🔍</div>
        <h3 style="margin-bottom:var(--sp-2)">Extracting Study Notes...</h3>
        <p style="font-size:var(--fs-sm);color:var(--text-secondary);margin-bottom:var(--sp-6)">${email.attachment.name}</p>
        <div class="progress-bar" style="margin-bottom:var(--sp-3)">
          <div class="progress-bar__fill" id="scan-progress" style="width:0%;transition:width 2s var(--ease-out)"></div>
        </div>
        <div style="font-size:var(--fs-xs);color:var(--text-tertiary)" id="scan-status">Parsing document...</div>
      </div>
    </div>
  `;
}

export function init() {
  // Email click handlers
  document.querySelectorAll('.email-item').forEach(item => {
    item.addEventListener('click', () => {
      const emailId = item.dataset.emailId;
      selectEmail(emailId);
    });
  });

  // Scan all button
  document.getElementById('scan-all-btn')?.addEventListener('click', () => {
    const unscanned = emails.find(e => !e.scanned && extractionResults[e.id]);
    if (unscanned) {
      selectEmail(unscanned.id);
    } else {
      showToast('All Done', 'All available emails have been scanned!', 'success');
    }
  });
}

function selectEmail(emailId) {
  // Highlight selected
  document.querySelectorAll('.email-item').forEach(el => el.classList.remove('active'));
  document.getElementById(`email-${emailId}`)?.classList.add('active');

  const email = emails.find(e => e.id === emailId);
  if (!email) return;

  selectedEmail = email;
  const resultsPanel = document.getElementById('inbox-results');
  
  if (extractionResults[emailId]) {
    // Show scanning animation, then results
    resultsPanel.innerHTML = renderScanningView(email);
    
    setTimeout(() => {
      document.getElementById('scan-progress').style.width = '30%';
      document.getElementById('scan-status').textContent = 'Extracting key concepts...';
    }, 100);

    setTimeout(() => {
      document.getElementById('scan-progress').style.width = '70%';
      document.getElementById('scan-status').textContent = 'Generating quiz questions...';
    }, 1000);

    setTimeout(() => {
      document.getElementById('scan-progress').style.width = '100%';
      document.getElementById('scan-status').textContent = 'Done!';
    }, 1800);

    setTimeout(() => {
      resultsPanel.innerHTML = renderExtractionResult(extractionResults[emailId]);
      initResultInteractions();
      showToast('Extraction Complete', `${extractionResults[emailId].concepts.length} concepts extracted from ${email.attachment.name}`, 'success');
    }, 2500);
  } else {
    resultsPanel.innerHTML = `
      <div class="card card--no-hover" style="height:100%;display:flex;align-items:center;justify-content:center">
        <div class="empty-state">
          <div class="empty-state__icon">📧</div>
          <div class="empty-state__title">${email.subject}</div>
          <div class="empty-state__desc">From: ${email.from}<br>${email.snippet}</div>
          ${email.attachment ? `
            <div style="margin-top:var(--sp-4)">
              <span class="badge badge--purple">📎 ${email.attachment.name} · ${email.attachment.size}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }
}

function initResultInteractions() {
  // Flip cards
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });

  // Accordion
  document.querySelectorAll('.accordion__header').forEach(header => {
    header.addEventListener('click', () => {
      header.parentElement.classList.toggle('active');
    });
  });

  // Concept chips
  document.querySelectorAll('.concept-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      if (!chip.classList.contains('added')) {
        chip.classList.add('added');
        chip.textContent = `✓ ${chip.dataset.concept}`;
        showToast('Node Added', `"${chip.dataset.concept}" added to knowledge graph`, 'success');
      }
    });
  });

  // Add all to graph
  document.getElementById('add-all-graph-btn')?.addEventListener('click', () => {
    document.querySelectorAll('.concept-chip:not(.added)').forEach(chip => {
      chip.classList.add('added');
      chip.textContent = `✓ ${chip.dataset.concept}`;
    });
    showToast('All Added', 'All concepts added to your knowledge graph 🧠', 'success');
  });
}
