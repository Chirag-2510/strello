// ═══════════════════════════════════════════
// ScholarSync — App Router & Core
// ═══════════════════════════════════════════

import { CURRENT_USER_ID, users } from './mock-data.js';
import { calculateScore, getBadges, showToast } from './utils/helpers.js';
import { initChat } from './utils/ai-chat.js';

import * as dashboard from './pages/dashboard.js';
import * as inbox from './pages/inbox.js';
import * as schedule from './pages/schedule.js';
import * as graph from './pages/graph.js';
import * as duels from './pages/duels.js';
import * as leaderboard from './pages/leaderboard.js';

// ── Page Registry ──
const pages = {
  dashboard: { module: dashboard, title: 'Dashboard', icon: '🏠' },
  inbox:     { module: inbox,     title: 'Inbox Scanner', icon: '📬' },
  schedule:  { module: schedule,  title: 'Study Schedule', icon: '📅' },
  graph:     { module: graph,     title: 'Knowledge Graph', icon: '🧠' },
  duels:     { module: duels,     title: 'Deadline Duels', icon: '⚔️' },
  leaderboard: { module: leaderboard, title: 'Wall of Fame', icon: '🏆' },
};

let currentPage = null;

// ── Initialize App ──
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initHeader();
  initChat();
  
  // Expose showToast globally for inline handlers
  window.ScholarSync = { toast: showToast };
  
  // Route to initial page
  handleRoute();
  
  // Listen for hash changes
  window.addEventListener('hashchange', handleRoute);
});

// ── Router ──
function handleRoute() {
  const hash = window.location.hash.slice(1) || 'dashboard';
  const pageName = pages[hash] ? hash : 'dashboard';
  
  if (currentPage === pageName) return;
  
  // Destroy previous page if it has a destroy method
  if (currentPage && pages[currentPage]?.module.destroy) {
    pages[currentPage].module.destroy();
  }
  
  currentPage = pageName;
  
  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageName);
  });
  
  // Update header title
  const headerTitle = document.getElementById('header-page-title');
  if (headerTitle) {
    headerTitle.textContent = `${pages[pageName].icon} ${pages[pageName].title}`;
  }
  
  // Render page
  const content = document.getElementById('page-content');
  content.innerHTML = pages[pageName].module.render();
  
  // Initialize page
  requestAnimationFrame(() => {
    pages[pageName].module.init();
  });
}

// ── Sidebar ──
function initSidebar() {
  const currentUser = users.find(u => u.id === CURRENT_USER_ID);
  const score = calculateScore(currentUser);
  const badges = getBadges(currentUser);
  
  // Set user info
  const userName = document.getElementById('sidebar-user-name');
  const userScore = document.getElementById('sidebar-user-score');
  const userAvatar = document.getElementById('sidebar-user-avatar');
  
  if (userName) userName.textContent = currentUser.name;
  if (userScore) userScore.textContent = `${score.toLocaleString()} pts · ${badges.join(' ')}`;
  if (userAvatar) {
    userAvatar.textContent = currentUser.initials;
    userAvatar.style.background = currentUser.color;
  }
  
  // Nav click handlers
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      window.location.hash = item.dataset.page;
    });
  });
}

// ── Header ──
function initHeader() {
  const currentUser = users.find(u => u.id === CURRENT_USER_ID);
  
  // Streak display
  const streakEl = document.getElementById('header-streak-count');
  if (streakEl) streakEl.textContent = currentUser.streak;
  
  // Notification bell
  const notifBtn = document.getElementById('header-notif-btn');
  notifBtn?.addEventListener('click', () => {
    showToast('Notifications', '3 new: Duel check-in due, ML quiz available, Streak milestone!', 'info');
  });
}
