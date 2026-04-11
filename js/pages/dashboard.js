// ═══════════════════════════════════════════
// ScholarSync — Dashboard Page
// ═══════════════════════════════════════════

import { users, graphNodes, duels, studySessions, activityFeed, CURRENT_USER_ID } from '../mock-data.js';
import { calculateScore, getBadges, getUserById, getUserAvatar, animateCounter, getStrengthColor, getSubjectTag, formatRelativeTime, formatTime, createProgressRing } from '../utils/helpers.js';

export function render() {
  const currentUser = getUserById(CURRENT_USER_ID);
  const score = calculateScore(currentUser);
  const weakNodes = graphNodes.filter(n => n.strength < 0.4).sort((a, b) => a.strength - b.strength).slice(0, 5);
  const upcomingSessions = studySessions.filter(s => new Date(s.date) > new Date() && !s.completed).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 3);
  const activeDuels = duels.filter(d => d.status === 'active' && (d.user_a === CURRENT_USER_ID || d.user_b === CURRENT_USER_ID));

  return `
    <div class="page page-enter" id="dashboard-page">
      <!-- Stats Row -->
      <div class="dashboard-stats">
        <div class="card card--compact">
          <div class="stat-icon stat-icon--purple">🧠</div>
          <div class="stat-card">
            <span class="stat-card__value text-gradient" data-count="${currentUser.concepts_mastered}">0</span>
            <span class="stat-card__label">Concepts Mastered</span>
            <span class="stat-card__trend stat-card__trend--up">↑ +3 this week</span>
          </div>
        </div>
        <div class="card card--compact">
          <div class="stat-icon stat-icon--cyan">⚔️</div>
          <div class="stat-card">
            <span class="stat-card__value" style="color:var(--accent-secondary)" data-count="${activeDuels.length}">0</span>
            <span class="stat-card__label">Active Duels</span>
            <span class="stat-card__trend stat-card__trend--up">${currentUser.duels_won} won total</span>
          </div>
        </div>
        <div class="card card--compact">
          <div class="stat-icon stat-icon--amber">🔥</div>
          <div class="stat-card">
            <span class="stat-card__value" style="color:var(--accent-warning)" data-count="${currentUser.streak}">0</span>
            <span class="stat-card__label">Day Streak</span>
            <span class="stat-card__trend stat-card__trend--up">Personal best: 14</span>
          </div>
        </div>
        <div class="card card--compact">
          <div class="stat-icon stat-icon--green">🏆</div>
          <div class="stat-card">
            <span class="stat-card__value" style="color:var(--accent-success)" data-count="${score}">0</span>
            <span class="stat-card__label">Total Score</span>
            <span class="stat-card__trend stat-card__trend--up">Rank #4</span>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card card--no-hover" style="margin-bottom:var(--sp-8)">
        <div class="section-header">
          <h3 class="section-title">⚡ Quick Actions</h3>
        </div>
        <div class="quick-actions">
          <button class="quick-action" onclick="window.location.hash='inbox'">
            <span class="quick-action__icon">📬</span>
            <span class="quick-action__label">Scan Inbox</span>
          </button>
          <button class="quick-action" onclick="window.location.hash='duels'">
            <span class="quick-action__icon">⚔️</span>
            <span class="quick-action__label">Create Duel</span>
          </button>
          <button class="quick-action" onclick="window.location.hash='schedule'">
            <span class="quick-action__icon">📚</span>
            <span class="quick-action__label">Study Session</span>
          </button>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="dashboard-grid">
        <!-- Left Column -->
        <div class="dashboard-grid__wide">
          <!-- Recent Activity -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">📋 Recent Activity</h3>
              <span class="section-link">View All</span>
            </div>
            <div class="activity-feed">
              ${activityFeed.map(item => `
                <div class="activity-item">
                  <div class="activity-item__icon">${item.icon}</div>
                  <div class="activity-item__text">${item.text}</div>
                  <span class="activity-item__time">${item.time}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Upcoming Sessions -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">📅 Upcoming Sessions</h3>
              <span class="section-link" onclick="window.location.hash='schedule'">View Calendar</span>
            </div>
            ${upcomingSessions.map(session => `
              <div class="activity-item" style="cursor:pointer">
                <div class="activity-item__icon" style="background:#F4F3FF">📚</div>
                <div class="activity-item__text">
                  <strong>${session.topic}</strong> — Session
                  <br><span style="font-size:var(--fs-xs);color:var(--text-tertiary)">${session.concepts.slice(0, 3).join(', ')}</span>
                </div>
                <span class="activity-item__time">${formatTime(session.date)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Right Column -->
        <div class="dashboard-grid__side">
          <!-- Weak Concepts -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">⚠️ Needs Review</h3>
              <span class="section-link" onclick="window.location.hash='graph'">View Graph</span>
            </div>
            ${weakNodes.map(node => `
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
            `).join('')}
          </div>

          <!-- Active Duels Mini -->
          <div class="card card--accent card--no-hover">
            <div class="section-header">
              <h3 class="section-title">⚔️ Active Duels</h3>
              <span class="section-link" onclick="window.location.hash='duels'">View All</span>
            </div>
            ${activeDuels.map(duel => {
              const opponent = getUserById(duel.user_a === CURRENT_USER_ID ? duel.user_b : duel.user_a);
              return `
                <div class="activity-item" style="cursor:pointer" onclick="window.location.hash='duels'">
                  ${getUserAvatar(opponent, 'avatar--sm')}
                  <div class="activity-item__text">
                    <strong>vs ${opponent.name}</strong><br>
                    <span style="font-size:var(--fs-xs);color:var(--text-tertiary)">${duel.topic}</span>
                  </div>
                  <span class="badge badge--${duel.progress_a > duel.progress_b ? 'green' : 'red'}" style="font-size:var(--fs-xs)">${duel.progress_a}%</span>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Score Breakdown -->
          <div class="card card--no-hover">
            <div class="section-header">
              <h3 class="section-title">📊 Score Breakdown</h3>
            </div>
            <div style="display:flex;flex-direction:column;gap:var(--sp-3)">
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Duels Won (×100)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${currentUser.duels_won * 100}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Streak Days (×15)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${currentUser.streak * 15}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Concepts (×10)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${currentUser.concepts_mastered * 10}</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:var(--fs-sm)">
                <span style="color:var(--text-secondary)">Sessions (×5)</span>
                <span style="font-weight:600;font-family:var(--font-mono)">${currentUser.sessions_completed * 5}</span>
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

export function init() {
  // Animate counters
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    animateCounter(el, target, 1200);
  });
}
