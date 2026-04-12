// ═══════════════════════════════════════════
// Strello — Deadline Duels Page
// ═══════════════════════════════════════════

import { getDuels, getUsers, getCurrentUser } from '../data-service.js';
import { getCountdown, formatDate, showToast } from '../utils/helpers.js';

let countdownIntervals = [];
let duelsData = [];
let usersData = [];
let currentUserId = null;

function getUserById(id) { return usersData.find(u => u.id === id) || null; }
function getUserAvatar(user, cls = '') {
  if (!user) return '<div class="avatar">?</div>';
  if (user.avatar_url) return `<div class="avatar ${cls}"><img src="${user.avatar_url}" alt="${user.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover"></div>`;
  return `<div class="avatar ${cls}" style="background:${user.color || '#7F56D9'}">${user.initials || '?'}</div>`;
}

export async function render(currentUser) {
  [duelsData, usersData] = await Promise.all([getDuels(), getUsers()]);
  currentUserId = currentUser.id;
  const activeDuels = duelsData.filter(d => d.status === 'active');
  const pastDuels = duelsData.filter(d => d.status !== 'active');

  return `
    <div class="page page-enter" id="duels-page">
      <!-- Header -->
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--sp-8)">
        <div>
          <h2 style="margin-bottom:var(--sp-2)"><i data-lucide="swords" style="width:24px;height:24px"></i> Deadline Duels</h2>
          <p style="color:var(--text-secondary);font-size:var(--fs-sm)">Challenge friends, set stakes, and stay accountable.</p>
        </div>
        <button class="btn btn--primary btn--lg btn--pill" id="create-duel-btn">
          + New Duel
        </button>
      </div>

      <!-- Active Duels -->
      <div class="section-header">
        <h3 class="section-title"><i data-lucide="flame" style="width:18px;height:18px"></i> Active (${activeDuels.length})</h3>
      </div>
      <div class="duels-grid" style="margin-bottom:var(--sp-10)">
        ${activeDuels.map(duel => renderDuelCard(duel)).join('')}
      </div>

      <!-- Past Duels -->
      <div class="section-header">
        <h3 class="section-title"><i data-lucide="scroll" style="width:18px;height:18px"></i> Past Duels (${pastDuels.length})</h3>
      </div>
      <div class="duels-grid">
        ${pastDuels.map(duel => renderDuelCard(duel)).join('')}
      </div>

      <!-- Create Duel Modal -->
      <div class="modal-overlay hidden" id="duel-modal">
        <div class="modal">
          <div class="modal__header">
            <h3 class="modal__title"><i data-lucide="swords" style="width:20px;height:20px"></i> Create New Duel</h3>
            <button class="modal__close" id="close-duel-modal">✕</button>
          </div>
          <div class="modal__body">
            <div class="form-group" style="margin-bottom:var(--sp-4)">
              <label class="form-label">Challenge Partner</label>
              <select class="form-select" id="duel-partner">
                <option value="">Select a friend...</option>
                ${usersData.filter(u => u.id !== currentUserId).map(u => `
                  <option value="${u.id}">${u.name} ${u.online ? '🟢' : '⚪'}</option>
                `).join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:var(--sp-4)">
              <label class="form-label">Topic</label>
              <input class="form-input" type="text" placeholder="e.g. Transformer Architecture Deep-Dive" id="duel-topic">
            </div>
            <div class="form-group" style="margin-bottom:var(--sp-4)">
              <label class="form-label">Deadline</label>
              <input class="form-input" type="datetime-local" id="duel-deadline">
            </div>
            <div class="form-group" style="margin-bottom:var(--sp-4)">
              <label class="form-label">Stake 🎯</label>
              <input class="form-input" type="text" placeholder="e.g. Loser buys coffee for a week ☕" id="duel-stake">
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--secondary" id="cancel-duel">Cancel</button>
            <button class="btn btn--primary" id="confirm-duel"><i data-lucide="lock" style="width:14px;height:14px"></i> Lock It In</button>
          </div>
        </div>
      </div>

      <!-- Contract Modal -->
      <div class="modal-overlay hidden" id="contract-modal">
        <div class="modal" style="max-width:640px">
          <div class="modal__body" style="padding:0">
            <div class="duel-contract" id="contract-content">
              <!-- Filled dynamically -->
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--primary btn--lg" id="accept-contract">✅ Accept Challenge</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDuelCard(duel) {
  const userA = getUserById(duel.user_a);
  const userB = getUserById(duel.user_b);
  const countdown = getCountdown(duel.deadline);
  const isActive = duel.status === 'active';
  const isCompleted = duel.status === 'completed';
  const isFailed = duel.status === 'failed';
  
  const statusBadge = isActive
    ? '<span class="badge badge--green">Active</span>'
    : isCompleted
    ? '<span class="badge badge--purple">Completed</span>'
    : '<span class="badge badge--red">Failed</span>';

  const winner = duel.winner ? getUserById(duel.winner) : null;

  return `
    <div class="card duel-card" style="${!isActive ? 'opacity:0.7' : ''}">
      <div class="duel-card__status">${statusBadge}</div>
      
      <!-- VS Header -->
      <div class="duel-card__vs">
        <div class="duel-card__player">
          ${getUserAvatar(userA, 'avatar--lg')}
          <div class="duel-card__player-name">${userA.name}</div>
          ${winner && winner.id === userA.id ? '<span class="badge badge--amber">🏆 Winner</span>' : ''}
        </div>
        <div class="duel-card__vs-badge">VS</div>
        <div class="duel-card__player">
          ${getUserAvatar(userB, 'avatar--lg')}
          <div class="duel-card__player-name">${userB.name}</div>
          ${winner && winner.id === userB.id ? '<span class="badge badge--amber">🏆 Winner</span>' : ''}
        </div>
      </div>

      <!-- Topic -->
      <div class="duel-card__topic">${duel.topic}</div>
      <div class="duel-card__stake">Stake: ${duel.stake_description}</div>

      <!-- Progress -->
      <div class="duel-card__progress">
        <div class="duel-progress-row">
          <span class="duel-progress-row__name">${userA.name.split(' ')[0]}</span>
          <div class="duel-progress-row__bar">
            <div class="progress-bar">
              <div class="progress-bar__fill" style="width:${duel.progress_a}%;background:${duel.progress_a > duel.progress_b ? 'var(--gradient-primary)' : 'var(--gradient-danger)'}"></div>
            </div>
          </div>
          <span class="duel-progress-row__pct">${duel.progress_a}%</span>
        </div>
        <div class="duel-progress-row">
          <span class="duel-progress-row__name">${userB.name.split(' ')[0]}</span>
          <div class="duel-progress-row__bar">
            <div class="progress-bar">
              <div class="progress-bar__fill" style="width:${duel.progress_b}%;background:${duel.progress_b > duel.progress_a ? 'var(--gradient-primary)' : 'var(--gradient-danger)'}"></div>
            </div>
          </div>
          <span class="duel-progress-row__pct">${duel.progress_b}%</span>
        </div>
      </div>

      <!-- Countdown -->
      ${isActive ? `
        <div class="duel-card__countdown" id="countdown-${duel.id}">
          <div class="countdown">
            <div class="countdown__segment">
              <span class="countdown__value" id="cd-${duel.id}-d">${countdown.days}</span>
              <span class="countdown__label">Days</span>
            </div>
            <span class="countdown__sep">:</span>
            <div class="countdown__segment">
              <span class="countdown__value" id="cd-${duel.id}-h">${String(countdown.hours).padStart(2, '0')}</span>
              <span class="countdown__label">Hrs</span>
            </div>
            <span class="countdown__sep">:</span>
            <div class="countdown__segment">
              <span class="countdown__value" id="cd-${duel.id}-m">${String(countdown.mins).padStart(2, '0')}</span>
              <span class="countdown__label">Min</span>
            </div>
            <span class="countdown__sep">:</span>
            <div class="countdown__segment">
              <span class="countdown__value" id="cd-${duel.id}-s">${String(countdown.secs).padStart(2, '0')}</span>
              <span class="countdown__label">Sec</span>
            </div>
          </div>
        </div>
      ` : `
        <div style="text-align:center;padding-top:var(--sp-3);border-top:1px solid var(--border-subtle);font-size:var(--fs-xs);color:var(--text-tertiary)">
          ${isCompleted ? `Completed ${formatDate(duel.deadline)}` : `Deadline passed ${formatDate(duel.deadline)}`}
        </div>
      `}
    </div>
  `;
}

export function init() {
  // Countdown timers
  countdownIntervals.forEach(clearInterval);
  countdownIntervals = [];

  duelsData.filter(d => d.status === 'active').forEach(duel => {
    const interval = setInterval(() => {
      const cd = getCountdown(duel.deadline);
      const dEl = document.getElementById(`cd-${duel.id}-d`);
      const hEl = document.getElementById(`cd-${duel.id}-h`);
      const mEl = document.getElementById(`cd-${duel.id}-m`);
      const sEl = document.getElementById(`cd-${duel.id}-s`);
      if (dEl) dEl.textContent = cd.days;
      if (hEl) hEl.textContent = String(cd.hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(cd.mins).padStart(2, '0');
      if (sEl) sEl.textContent = String(cd.secs).padStart(2, '0');
    }, 1000);
    countdownIntervals.push(interval);
  });

  // Create duel modal
  const modal = document.getElementById('duel-modal');
  const contractModal = document.getElementById('contract-modal');

  document.getElementById('create-duel-btn')?.addEventListener('click', () => {
    modal.classList.remove('hidden');
  });

  document.getElementById('close-duel-modal')?.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  document.getElementById('cancel-duel')?.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  // Confirm duel → show contract
  document.getElementById('confirm-duel')?.addEventListener('click', () => {
    const partnerId = document.getElementById('duel-partner')?.value;
    const topic = document.getElementById('duel-topic')?.value;
    const deadline = document.getElementById('duel-deadline')?.value;
    const stake = document.getElementById('duel-stake')?.value;

    if (!partnerId || !topic || !deadline || !stake) {
      showToast('Missing Fields', 'Please fill in all fields to create a duel.', 'warning');
      return;
    }

    const partner = getUserById(partnerId);
    const currentUser = getUserById(currentUserId);

    modal.classList.add('hidden');
    
    // Show contract
    document.getElementById('contract-content').innerHTML = `
      <div class="duel-contract__title"><i data-lucide="swords" style="width:24px;height:24px"></i> Duel Contract</div>
      <div class="duel-contract__text">
        <strong>${currentUser.name}</strong> and <strong>${partner.name}</strong> have committed to complete
        <em>"${topic}"</em> by <strong>${new Date(deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</strong>.
        <br><br>
        <strong>Stake:</strong> ${stake}
        <br><br>
        Both parties acknowledge this commitment.
      </div>
      <div class="duel-contract__signatures">
        <div class="duel-contract__sig">
          ${getUserAvatar(currentUser)}
          <div class="duel-contract__sig-line"></div>
          <span class="duel-contract__sig-name">${currentUser.name}</span>
        </div>
        <div class="duel-contract__sig">
          ${getUserAvatar(partner)}
          <div class="duel-contract__sig-line" style="animation-delay:1s"></div>
          <span class="duel-contract__sig-name">${partner.name}</span>
        </div>
      </div>
    `;
    contractModal.classList.remove('hidden');
  });

  document.getElementById('accept-contract')?.addEventListener('click', () => {
    contractModal.classList.add('hidden');
    showToast('Duel Locked In! ⚔️', 'Don\'t embarrass yourself. Study schedule has been created.', 'success');
  });

  contractModal?.addEventListener('click', (e) => {
    if (e.target === contractModal) contractModal.classList.add('hidden');
  });
}

export function destroy() {
  countdownIntervals.forEach(clearInterval);
  countdownIntervals = [];
}
