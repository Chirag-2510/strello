// ═══════════════════════════════════════════
// Strello — Wall of Fame (Leaderboard)
// ═══════════════════════════════════════════

import { getUsers, calculateScore, getBadges } from '../data-service.js';
import { animateCounter, showToast } from '../utils/helpers.js';

function getUserAvatar(user, cls = '') {
  if (!user) return '<div class="avatar">?</div>';
  if (user.avatar_url) return `<div class="avatar ${cls}"><img src="${user.avatar_url}" alt="${user.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover"></div>`;
  return `<div class="avatar ${cls}" style="background:${user.color || '#7F56D9'}">${user.initials || '?'}</div>`;
}

function getBadgeLabel(badge) {
  const labels = { '🔥': 'On Fire', '🧠': 'Deep Thinker', '⚔️': 'Duel Master', '📬': 'Inbox Zero', '🏆': 'Scholar' };
  return labels[badge] || badge;
}

export async function render(currentUser) {
  const allUsers = await getUsers();
  
  // Build leaderboard
  const leaderboard = allUsers.map(u => ({
    ...u,
    score: calculateScore(u),
    badges: getBadges(u),
  })).sort((a, b) => b.score - a.score).map((u, i) => ({ ...u, rank: i + 1 }));

  const me = leaderboard.find(u => u.id === currentUser.id);
  const top3 = leaderboard.slice(0, 3);

  const currentIdx = leaderboard.findIndex(u => u.id === currentUser.id);
  const userAbove = currentIdx > 0 ? leaderboard[currentIdx - 1] : null;
  const pointsToNext = userAbove && me ? userAbove.score - me.score : 0;

  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);
  const medals = { 0: '🥈', 1: '🥇', 2: '🥉' };
  const podiumClasses = { 0: 'podium-card--silver', 1: 'podium-card--gold', 2: 'podium-card--bronze' };

  return `
    <div class="page page-enter" id="leaderboard-page">
      <!-- Current User Banner -->
      ${me ? `
        <div class="score-banner">
          ${getUserAvatar(me)}
          <div class="score-banner__msg">
            You're rank <span class="score-banner__highlight">#${me.rank}</span> with 
            <span class="score-banner__highlight">${me.score.toLocaleString()}</span> points.
            ${userAbove ? `<strong>${userAbove.name}</strong> is only <span class="score-banner__highlight">${pointsToNext}</span> points ahead.` : "You're #1!"}
          </div>
          <div style="display:flex;gap:var(--sp-1)">
            ${me.badges.map(b => `<span class="badge badge--emoji" title="${getBadgeLabel(b)}">${b}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Podium -->
      <div class="leaderboard-podium">
        ${podiumOrder.map((user, i) => `
          <div class="podium-card ${podiumClasses[i]}">
            <div class="podium-card__rank">${medals[i]}</div>
            ${getUserAvatar(user, 'avatar--xl')}
            <div class="podium-card__name">${user.name}</div>
            <div class="podium-card__score" data-count="${user.score}">0</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary);display:flex;align-items:center;gap:var(--sp-1)">
              <i data-lucide="flame" style="width:14px;height:14px"></i> ${user.streak} day streak
            </div>
            <div class="podium-card__badges">
              ${user.badges.map(b => `<span class="badge badge--emoji" title="${getBadgeLabel(b)}">${b}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Score Formula -->
      <div class="card card--no-hover" style="margin-bottom:var(--sp-8);text-align:center;padding:var(--sp-4) var(--sp-6)">
        <span style="font-size:var(--fs-sm);color:var(--text-tertiary)">Score Formula: </span>
        <code style="font-family:var(--font-mono);font-size:var(--fs-sm);color:var(--accent-primary)">
          (duels_won × 100) + (streak × 15) + (concepts × 10) + (sessions × 5)
        </code>
      </div>

      <!-- Full Ranking Table -->
      <div class="card card--no-hover">
        <div class="section-header">
          <h3 class="section-title"><i data-lucide="trophy" style="width:18px;height:18px"></i> Full Rankings</h3>
        </div>

        <div class="leaderboard-row leaderboard-row--header">
          <span>#</span>
          <span></span>
          <span>Name</span>
          <span>Score</span>
          <span>Streak</span>
          <span>Duels</span>
          <span>Badges</span>
        </div>

        ${leaderboard.map(user => `
          <div class="leaderboard-row ${user.id === currentUser.id ? 'leaderboard-row--current' : ''}">
            <span class="leaderboard-row__rank">${user.rank <= 3 ? ['🥇', '🥈', '🥉'][user.rank - 1] : user.rank}</span>
            ${getUserAvatar(user, 'avatar--sm')}
            <span class="leaderboard-row__name">
              ${user.name}
              ${user.online ? '<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--accent-success);margin-left:6px"></span>' : ''}
            </span>
            <span class="leaderboard-row__score">${user.score.toLocaleString()}</span>
            <span class="leaderboard-row__streak"><i data-lucide="flame" style="width:12px;height:12px"></i> ${user.streak}</span>
            <span class="leaderboard-row__duels">${user.duels_won}W</span>
            <span class="leaderboard-row__badges">
              ${user.badges.map(b => `<span title="${getBadgeLabel(b)}">${b}</span>`).join(' ')}
            </span>
          </div>
        `).join('')}
      </div>

      <!-- Badge Legend -->
      <div class="card card--no-hover" style="margin-top:var(--sp-6)">
        <div class="section-header">
          <h3 class="section-title"><i data-lucide="award" style="width:18px;height:18px"></i> Badge Guide</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:var(--sp-4)">
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem"><i data-lucide="flame" style="width:24px;height:24px;color:var(--accent-warning)"></i></span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">On Fire</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">7+ day streak</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem"><i data-lucide="brain" style="width:24px;height:24px;color:var(--accent-primary)"></i></span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Deep Thinker</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">50+ concepts mastered</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem"><i data-lucide="swords" style="width:24px;height:24px;color:var(--accent-danger)"></i></span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Duel Master</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">10+ duels won</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem"><i data-lucide="mail" style="width:24px;height:24px;color:var(--accent-secondary)"></i></span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Inbox Zero</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">20+ emails scanned</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem"><i data-lucide="trophy" style="width:24px;height:24px;color:#B54708"></i></span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Scholar</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">1,000+ total score</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function init() {
  document.querySelectorAll('.podium-card__score[data-count]').forEach((el, i) => {
    setTimeout(() => {
      const target = parseInt(el.dataset.count);
      animateCounter(el, target, 1500);
    }, i * 300 + 500);
  });
}
