// ═══════════════════════════════════════════
// ScholarSync — Helper Utilities
// ═══════════════════════════════════════════

import { users } from '../mock-data.js';

// ── Scoring ──
export function calculateScore(user) {
  return (user.duels_won * 100) + (user.streak * 15) + (user.concepts_mastered * 10) + (user.sessions_completed * 5);
}

export function getLeaderboard() {
  return users
    .map(u => ({ ...u, score: calculateScore(u), badges: getBadges(u) }))
    .sort((a, b) => b.score - a.score)
    .map((u, i) => ({ ...u, rank: i + 1 }));
}

// ── Badges ──
export function getBadges(user) {
  const badges = [];
  if (user.streak >= 7) badges.push('🔥');
  if (user.concepts_mastered >= 50) badges.push('🧠');
  if (user.duels_won >= 10) badges.push('⚔️');
  if (user.scanned_emails >= 20) badges.push('📬');
  const score = calculateScore(user);
  if (score >= 1000) badges.push('🏆');
  return badges;
}

export function getBadgeLabel(emoji) {
  const labels = {
    '🔥': 'On Fire',
    '🧠': 'Deep Thinker',
    '⚔️': 'Duel Master',
    '📬': 'Inbox Zero',
    '🏆': 'Scholar',
  };
  return labels[emoji] || '';
}

// ── Date Formatting ──
export function formatRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
}

export function getDayName(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
}

export function getDayNumber(dateStr) {
  return new Date(dateStr).getDate();
}

export function isToday(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

// ── Countdown ──
export function getCountdown(deadlineStr) {
  const deadline = new Date(deadlineStr);
  const now = new Date();
  const diff = deadline - now;

  if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true };

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
    secs: Math.floor((diff % 60000) / 1000),
    expired: false,
  };
}

// ── Node Strength ──
export function getStrengthColor(strength) {
  if (strength >= 0.8) return 'var(--accent-success)';
  if (strength >= 0.6) return 'var(--accent-secondary)';
  if (strength >= 0.4) return 'var(--accent-warning)';
  return 'var(--accent-danger)';
}

export function getStrengthLabel(strength) {
  if (strength >= 0.8) return 'Strong';
  if (strength >= 0.6) return 'Good';
  if (strength >= 0.4) return 'Moderate';
  return 'Weak';
}

// ── SVG Progress Ring ──
export function createProgressRing(size, strokeWidth, progress, color) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress * circumference);
  
  return `
    <div class="progress-ring" style="width:${size}px;height:${size}px">
      <svg class="progress-ring__svg" width="${size}" height="${size}">
        <circle class="progress-ring__bg" cx="${size/2}" cy="${size/2}" r="${radius}" stroke-width="${strokeWidth}"/>
        <circle class="progress-ring__fill" cx="${size/2}" cy="${size/2}" r="${radius}" 
                stroke-width="${strokeWidth}" stroke="${color}"
                stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
      </svg>
      <span class="progress-ring__label" style="color:${color}">${Math.round(progress * 100)}%</span>
    </div>
  `;
}

// ── User Lookup ──
export function getUserById(id) {
  return users.find(u => u.id === id);
}

export function getUserAvatar(user, sizeClass = '') {
  const cls = sizeClass ? `avatar ${sizeClass}` : 'avatar';
  return `<div class="${cls}" style="background:${user.color}">${user.initials}</div>`;
}

// ── Subject Tag ──
export function getSubjectTag(subject) {
  const classMap = {
    'Machine Learning': 'tag--ml',
    'Organic Chemistry': 'tag--chemistry',
    'Linear Algebra': 'tag--math',
    'World History': 'tag--history',
  };
  return `<span class="tag ${classMap[subject] || 'tag--default'}">${subject}</span>`;
}

// ── Animated Counter ──
export function animateCounter(element, target, duration = 1000) {
  const start = 0;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(start + (target - start) * eased);
    element.textContent = current.toLocaleString();
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

// ── Toast Notifications ──
let toastContainer = null;
export function showToast(title, message, type = 'info') {
  if (!toastContainer) {
    toastContainer = document.getElementById('toast-container');
  }
  
  const icons = { success: '✅', warning: '⚠️', error: '❌', info: '💡' };
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${icons[type]}</span>
    <div class="toast__content">
      <div class="toast__title">${title}</div>
      <div class="toast__message">${message}</div>
    </div>
    <button class="toast__dismiss" onclick="this.parentElement.remove()">✕</button>
  `;
  
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

// ── Generate unique ID ──
export function uid() {
  return 'id_' + Math.random().toString(36).substring(2, 9);
}

// ── Debounce ──
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
