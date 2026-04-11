// ═══════════════════════════════════════════
// ScholarSync — Wall of Fame (Leaderboard)
// ═══════════════════════════════════════════

import { CURRENT_USER_ID } from '../mock-data.js';
import { getLeaderboard, getBadgeLabel, getUserAvatar, animateCounter, calculateScore, getUserById } from '../utils/helpers.js';

export function render() {
  const leaderboard = getLeaderboard();
  const currentUser = leaderboard.find(u => u.id === CURRENT_USER_ID);
  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  // Find user above current user
  const currentIdx = leaderboard.findIndex(u => u.id === CURRENT_USER_ID);
  const userAbove = currentIdx > 0 ? leaderboard[currentIdx - 1] : null;
  const pointsToNext = userAbove ? userAbove.score - currentUser.score : 0;

  // Reorder podium: 2nd, 1st, 3rd
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);
  const medals = { 0: '🥈', 1: '🥇', 2: '🥉' };
  const podiumClasses = { 0: 'podium-card--silver', 1: 'podium-card--gold', 2: 'podium-card--bronze' };

  return `
    <div class="page page-enter" id="leaderboard-page">
      <!-- Current User Banner -->
      ${currentUser ? `
        <div class="score-banner">
          ${getUserAvatar(currentUser)}
          <div class="score-banner__msg">
            You're rank <span class="score-banner__highlight">#${currentUser.rank}</span> with 
            <span class="score-banner__highlight">${currentUser.score.toLocaleString()}</span> points.
            ${userAbove ? `<strong>${userAbove.name}</strong> is only <span class="score-banner__highlight">${pointsToNext}</span> points ahead.` : 'You\'re #1! 👑'}
          </div>
          <div style="display:flex;gap:var(--sp-1)">
            ${currentUser.badges.map(b => `<span class="badge badge--emoji" title="${getBadgeLabel(b)}">${b}</span>`).join('')}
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
              🔥 ${user.streak} day streak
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
          <h3 class="section-title">🏆 Full Rankings</h3>
        </div>

        <!-- Table Header -->
        <div class="leaderboard-row leaderboard-row--header">
          <span>#</span>
          <span></span>
          <span>Name</span>
          <span>Score</span>
          <span>Streak</span>
          <span>Duels</span>
          <span>Badges</span>
        </div>

        <!-- Table Body -->
        ${leaderboard.map(user => `
          <div class="leaderboard-row ${user.id === CURRENT_USER_ID ? 'leaderboard-row--current' : ''}">
            <span class="leaderboard-row__rank">${user.rank <= 3 ? ['🥇', '🥈', '🥉'][user.rank - 1] : user.rank}</span>
            ${getUserAvatar(user, 'avatar--sm')}
            <span class="leaderboard-row__name">
              ${user.name}
              ${user.online ? '<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--accent-success);margin-left:6px"></span>' : ''}
            </span>
            <span class="leaderboard-row__score">${user.score.toLocaleString()}</span>
            <span class="leaderboard-row__streak">🔥 ${user.streak}</span>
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
          <h3 class="section-title">🎖️ Badge Guide</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(240px, 1fr));gap:var(--sp-4)">
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem">🔥</span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">On Fire</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">7+ day streak</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem">🧠</span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Deep Thinker</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">50+ concepts mastered</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem">⚔️</span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Duel Master</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">10+ duels won</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem">📬</span>
            <div>
              <div style="font-size:var(--fs-sm);font-weight:600">Inbox Zero</div>
              <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">20+ emails scanned</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:var(--sp-3)">
            <span style="font-size:1.5rem">🏆</span>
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

export function init() {
  // Animate podium scores
  document.querySelectorAll('.podium-card__score[data-count]').forEach((el, i) => {
    setTimeout(() => {
      const target = parseInt(el.dataset.count);
      animateCounter(el, target, 1500);
    }, i * 300 + 500);
  });
}
