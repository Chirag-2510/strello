// ═══════════════════════════════════════════
// Strello — Dashboard Page
// ═══════════════════════════════════════════

import { getCurrentUser, getGraphNodes, getDuels, getSessions, getActivityFeed, getUsers, calculateScore, getUserById as fetchUserById } from '../data-service.js';
import { animateCounter, getStrengthColor, formatTime } from '../utils/helpers.js';

function icon(name, size = 16) {
  return `<i data-lucide="${name}" style="width:${size}px;height:${size}px"></i>`;
}

function getUserAvatar(user, cls = '') {
  if (!user) return '<div class="avatar">?</div>';
  if (user.avatar_url) {
    return `<div class="avatar ${cls}"><img src="${user.avatar_url}" alt="${user.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover"></div>`;
  }
  return `<div class="avatar ${cls}" style="background:${user.color || '#7F56D9'}">${user.initials || '?'}</div>`;
}

export async function render(currentUser) {
  const [graphNodes, allDuels, sessions, activity, allUsers] = await Promise.all([
    getGraphNodes(),
    getDuels(),
    getSessions(),
    getActivityFeed(),
    getUsers(),
  ]);

  const score = calculateScore(currentUser);
  const weakNodes = graphNodes.filter(n => n.strength < 0.4).sort((a, b) => a.strength - b.strength).slice(0, 5);
  const upcomingSessions = sessions.filter(s => new Date(s.session_date) > new Date() && !s.completed).sort((a, b) => new Date(a.session_date) - new Date(b.session_date)).slice(0, 3);
  const activeDuels = allDuels.filter(d => d.status === 'active');

  return `
    <div class="page page-enter" id="dashboard-page">
      <!-- Stats Row -->
      <div class="dashboard-stats">
        <div class="card card--compact">
          <div class="stat-icon stat-icon--purple">${icon('brain', 22)}</div>
          <div class="stat-card">
            <span class="stat-card__value text-gradient" data-count="${currentUser.concepts_mastered || 0}">0</span>
            <span class="stat-card__label">Concepts Mastered</span>
            <span class="stat-card__trend stat-card__trend--up">${icon('trending-up', 14)} +3 this week</span>
          </div>
        </div>
        <div class="card card--compact">
          <div class="stat-icon stat-icon--cyan">${icon('swords', 22)}</div>
          <div class="stat-card">
            <span class="stat-card__value" style="color:var(--accent-secondary)" data-count="${activeDuels.length}">0</span>
            <span class="stat-card__label">Active Duels</span>
            <span class="stat-card__trend stat-card__trend--up">${currentUser.duels_won || 0} won total</span>
          </div>
        </div>
        <div class="card card--compact">
          <div class="stat-icon stat-icon--amber">${icon('flame', 22)}</div>
          <div class="stat-card">
            <span class="stat-card__value" style="color:var(--accent-warning)" data-count="${currentUser.streak || 0}">0</span>
            <span class="stat-card__label">Day Streak</span>
            <span class="stat-card__trend stat-card__trend--up">Keep it going!</span>
          </div>
        </div>
        <div class="card card--compact">
          <div class="stat-icon stat-icon--green">${icon('trophy', 22)}</div>
          <div class="stat-card">
            <span class="stat-card__value" style="color:var(--accent-success)" data-count="${score}">0</span>
            <span class="stat-card__label">Total Score</span>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card card--no-hover" style="margin-bottom:var(--sp-8)">
        <div class="section-header">
          <h3 class="section-title">${icon('zap', 18)} Quick Actions</h3>
        </div>
        <div class="quick-actions">
          <button class="quick-action" onclick="window.location.hash='inbox'">
            <span class="quick-action__icon">${icon('mail', 24)}</span>
            <span class="quick-action__label">Scan Inbox</span>
          </button>
          <button class="quick-action" onclick="window.location.hash='duels'">
            <span class="quick-action__icon">${icon('swords', 24)}</span>
            <span class="quick-action__label">Create Duel</span>
          </button>
          <button class="quick-action" onclick="window.location.hash='schedule'">
            <span class="quick-action__icon">${icon('book-open', 24)}</span>
            <span class="quick-action__label">Study Session</span>
          </button>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="dashboard-grid">
        <div class="dashboard-grid__wide">
          <!-- Activity -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">${icon('activity', 18)} Recent Activity</h3>
            </div>
            <div class="activity-feed">
              ${activity.length ? activity.map(item => `
                <div class="activity-item">
                  <div class="activity-item__icon"><i data-lucide="${item.icon || 'circle'}" style="width:16px;height:16px;color:var(--text-tertiary)"></i></div>
                  <div class="activity-item__text">${item.text}</div>
                  <span class="activity-item__time">${item.time_label}</span>
                </div>
              `).join('') : '<div style="color:var(--text-tertiary);font-size:var(--fs-sm);padding:var(--sp-4)">No activity yet. Start studying!</div>'}
            </div>
          </div>

          <!-- Upcoming Sessions -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">${icon('calendar', 18)} Upcoming Sessions</h3>
              <span class="section-link" onclick="window.location.hash='schedule'">View Calendar</span>
            </div>
            ${upcomingSessions.length ? upcomingSessions.map(session => `
              <div class="activity-item" style="cursor:pointer">
                <div class="activity-item__icon" style="background:#F4F3FF"><i data-lucide="book-open" style="width:16px;height:16px;color:var(--accent-primary)"></i></div>
                <div class="activity-item__text">
                  <strong>${session.topic}</strong> — Session
                  <br><span style="font-size:var(--fs-xs);color:var(--text-tertiary)">${(session.concepts || []).slice(0, 3).join(', ') || 'No concepts'}</span>
                </div>
                <span class="activity-item__time">${formatTime(session.session_date)}</span>
              </div>
            `).join('') : '<div style="color:var(--text-tertiary);font-size:var(--fs-sm);padding:var(--sp-4)">No upcoming sessions. Create one!</div>'}
          </div>
        </div>

        <!-- Right Column -->
        <div class="dashboard-grid__side">
          <!-- Weak Concepts -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">${icon('alert-triangle', 18)} Needs Review</h3>
              <span class="section-link" onclick="window.location.hash='graph'">View Graph</span>
            </div>
            ${weakNodes.length ? weakNodes.map(node => `
              <div class="weak-concept" onclick="window.location.hash='graph'">
                <div style="width:8px;height:8px;border-radius:50%;background:${getStrengthColor(node.strength)};flex-shrink:0"></div>
                <div class="weak-concept__info">
                  <div class="weak-concept__name">${node.label}</div>
                  <div class="weak-concept__subject">${node.subject}</div>
                </div>
                <div class="weak-concept__strength">
                  <div class="progress-bar" style="height:4px">
                    <div class="progress-bar__fill" style="width:${node.strength * 100}%;background:${getStrengthColor(node.strength)}"></div>
                  </div>
                </div>
              </div>
            `).join('') : '<div style="color:var(--text-tertiary);font-size:var(--fs-sm);padding:var(--sp-4)">No concepts yet. Scan your inbox!</div>'}
          </div>

          <!-- Active Duels -->
          <div class="card card--accent card--no-hover">
            <div class="section-header">
              <h3 class="section-title">${icon('swords', 18)} Active Duels</h3>
              <span class="section-link" onclick="window.location.hash='duels'">View All</span>
            </div>
            ${activeDuels.length ? activeDuels.map(duel => {
              const opponentId = duel.user_a === currentUser.id ? duel.user_b : duel.user_a;
              const opponent = allUsers.find(u => u.id === opponentId);
              const progress = duel.user_a === currentUser.id ? duel.progress_a : duel.progress_b;
              return `
                <div class="activity-item" style="cursor:pointer" onclick="window.location.hash='duels'">
                  ${opponent ? getUserAvatar(opponent, 'avatar--sm') : '<div class="avatar avatar--sm">?</div>'}
                  <div class="activity-item__text">
                    <strong>vs ${opponent?.name || 'Unknown'}</strong><br>
                    <span style="font-size:var(--fs-xs);color:var(--text-tertiary)">${duel.topic}</span>
                  </div>
                  <span class="badge ${progress > 50 ? 'badge--green' : 'badge--red'}" style="font-size:var(--fs-xs)">${progress}%</span>
                </div>
              `;
            }).join('') : '<div style="color:var(--text-tertiary);font-size:var(--fs-sm);padding:var(--sp-4)">No active duels. Challenge someone!</div>'}
          </div>

          <!-- Score Breakdown -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">${icon('bar-chart-3', 18)} Score Breakdown</h3>
            </div>
            <div style="display:flex;flex-direction:column;gap:var(--sp-3)">
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Duels Won (×100)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${(currentUser.duels_won || 0) * 100}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Streak Days (×15)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${(currentUser.streak || 0) * 15}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Concepts (×10)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${(currentUser.concepts_mastered || 0) * 10}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Sessions (×5)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${(currentUser.sessions_completed || 0) * 5}</span>
              </div>
              <div class="divider"></div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-md);font-weight:700">
                <span>Total</span>
                <span class="text-gradient" style="font-family:var(--font-mono)">${score}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function init() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    animateCounter(el, target, 1200);
  });
}
