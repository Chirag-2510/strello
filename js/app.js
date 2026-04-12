// ═══════════════════════════════════════════
// Strello — App Router & Core
// ═══════════════════════════════════════════

import { getCurrentUser, checkAuth, logout, calculateScore, getBadges } from './data-service.js';
import { showToast } from './utils/helpers.js';
import { initChat } from './utils/ai-chat.js';
import { loadTheme, loadAccent } from './pages/settings.js';

// Apply saved theme + accent immediately (before render) to avoid flash
loadTheme();
loadAccent();

import * as dashboard from './pages/dashboard.js';
import * as inbox from './pages/inbox.js';
import * as schedule from './pages/schedule.js';
import * as graph from './pages/graph.js';
import * as duels from './pages/duels.js';
import * as leaderboard from './pages/leaderboard.js';
import * as settings from './pages/settings.js';
import * as notes from './pages/notes.js';

// ── Page Registry ──
const pages = {
  dashboard:   { module: dashboard,   title: 'Dashboard' },
  inbox:       { module: inbox,       title: 'Inbox Scanner' },
  schedule:    { module: schedule,    title: 'Study Schedule' },
  graph:       { module: graph,       title: 'Knowledge Graph' },
  duels:       { module: duels,       title: 'Deadline Duels' },
  leaderboard: { module: leaderboard, title: 'Wall of Fame' },
  settings:    { module: settings,    title: 'Settings' },
  notes:       { module: notes,       title: 'Notes' },
};

let currentPage = null;
let currentUser = null;

// ── Initialize App ──
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Lucide icons in the shell
  if (window.lucide) lucide.createIcons();

  // Check auth and get user
  const auth = await checkAuth();
  if (!auth) return; // Will redirect to landing

  currentUser = await getCurrentUser();
  if (!currentUser) return;

  initSidebar(currentUser);
  initHeader(currentUser);
  initChat();
  loadBadges(); // Load real counts for nav badges
  
  // Expose utilities globally
  window.Strello = { toast: showToast, logout };
  
  // Route to initial page
  handleRoute();
  window.addEventListener('hashchange', handleRoute);
});

async function loadBadges() {
  try {
    // Unscanned emails → Inbox badge
    const emailsRes = await fetch('/api/emails');
    if (emailsRes.ok) {
      const emails = await emailsRes.json();
      const unscanned = emails.filter(e => !e.scanned).length;
      const badge = document.getElementById('badge-inbox');
      if (badge) {
        badge.textContent = unscanned;
        badge.classList.toggle('hidden', unscanned === 0);
      }
    }
  } catch (_) {}

  try {
    // Active duels → Duels badge
    const duelsRes = await fetch('/api/duels');
    if (duelsRes.ok) {
      const duels = await duelsRes.json();
      const active = duels.filter(d => d.status === 'active').length;
      const badge = document.getElementById('badge-duels');
      if (badge) {
        badge.textContent = active;
        badge.classList.toggle('hidden', active === 0);
      }
    }
  } catch (_) {}
}

// ── Router ──
async function handleRoute() {
  const hash = window.location.hash.slice(1) || 'dashboard';
  const pageName = pages[hash] ? hash : 'dashboard';
  
  if (currentPage === pageName) return;
  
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
    headerTitle.textContent = pages[pageName].title;
  }
  
  // Show loading state
  const content = document.getElementById('page-content');
  content.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:400px;color:var(--text-tertiary)"><i data-lucide="loader-2" style="width:24px;height:24px;animation:spin 1s linear infinite"></i></div>`;
  if (window.lucide) lucide.createIcons();

  // Render page (pass currentUser to render if it accepts it)
  const html = await pages[pageName].module.render(currentUser);
  content.innerHTML = html;
  
  // Initialize page (support async init)
  requestAnimationFrame(async () => {
    await pages[pageName].module.init(currentUser);
    if (window.lucide) lucide.createIcons();
  });
}

// ── Sidebar ──
function initSidebar(user) {
  const score = calculateScore(user);
  const badges = getBadges(user);
  
  const userName = document.getElementById('sidebar-user-name');
  const userScore = document.getElementById('sidebar-user-score');
  const userAvatar = document.getElementById('sidebar-user-avatar');
  
  if (userName) userName.textContent = user.name;
  if (userScore) userScore.textContent = `${score.toLocaleString()} pts · ${badges.join(' ') || '—'}`;
  if (userAvatar) {
    if (user.avatar_url) {
      userAvatar.innerHTML = `<img src="${user.avatar_url}" alt="${user.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
    } else {
      userAvatar.textContent = user.initials;
      userAvatar.style.background = user.color;
    }
  }
  
  // Nav click handlers
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      window.location.hash = item.dataset.page;
    });
  });
}

// ── Header ──
function initHeader(user) {
  const streakEl = document.getElementById('header-streak-count');
  if (streakEl) streakEl.textContent = user.streak || 0;
  
  const notifBtn = document.getElementById('header-notif-btn');
  notifBtn?.addEventListener('click', () => {
    showToast('Notifications', 'No new notifications.', 'info');
  });
}
