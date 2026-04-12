// ═══════════════════════════════════════════
// Strello — Data Service (API Layer)
// Replaces static mock-data.js imports
// ═══════════════════════════════════════════

let _currentUser = null;
let _users = [];
let _subjectColors = {};

// ── Auth ──
export async function checkAuth() {
  const res = await fetch('/api/auth/status');
  const data = await res.json();
  if (!data.authenticated) {
    window.location.href = '/';
    return null;
  }
  return data;
}

export async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = '/';
}

// ── Current User ──
export async function getCurrentUser() {
  if (_currentUser) return _currentUser;
  const res = await fetch('/api/me');
  if (!res.ok) { window.location.href = '/'; return null; }
  _currentUser = await res.json();
  return _currentUser;
}

export function clearUserCache() {
  _currentUser = null;
}

// ── Users (Leaderboard) ──
export async function getUsers() {
  const res = await fetch('/api/users');
  if (!res.ok) return [];
  _users = await res.json();
  return _users;
}

export function getCachedUsers() {
  return _users;
}

export function getUserById(id) {
  return _users.find(u => u.id === id) || null;
}

// ── Subject Colors ──
export async function getSubjectColors() {
  if (Object.keys(_subjectColors).length) return _subjectColors;
  const res = await fetch('/api/subject-colors');
  if (!res.ok) {
    return {
      'Machine Learning': { bg: '#F4F3FF', color: '#6941C6', node: '#7F56D9' },
      'Organic Chemistry': { bg: '#FFFAEB', color: '#B54708', node: '#F79009' },
      'Linear Algebra': { bg: '#F0FDF9', color: '#107569', node: '#15B79E' },
      'World History': { bg: '#FDF2FA', color: '#C11574', node: '#EE46BC' },
    };
  }
  _subjectColors = await res.json();
  return _subjectColors;
}

// ── Knowledge Graph ──
export async function getGraphNodes() {
  const res = await fetch('/api/graph/nodes');
  if (!res.ok) return [];
  return res.json();
}

export async function createGraphNode(node) {
  const res = await fetch('/api/graph/nodes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(node),
  });
  return res.json();
}

export async function getGraphEdges() {
  const res = await fetch('/api/graph/edges');
  if (!res.ok) return [];
  return res.json();
}

export async function createGraphEdge(edge) {
  const res = await fetch('/api/graph/edges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(edge),
  });
  return res.json();
}

// ── Study Sessions ──
export async function getSessions() {
  const res = await fetch('/api/sessions');
  if (!res.ok) return [];
  return res.json();
}

export async function createSession(session) {
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(session),
  });
  return res.json();
}

// ── Duels ──
export async function getDuels() {
  const res = await fetch('/api/duels');
  if (!res.ok) return [];
  return res.json();
}

export async function createDuel(duel) {
  const res = await fetch('/api/duels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(duel),
  });
  return res.json();
}

// ── Activity Feed ──
export async function getActivityFeed() {
  const res = await fetch('/api/activity');
  if (!res.ok) return [];
  return res.json();
}

// ── Emails ──
export async function getEmails() {
  const res = await fetch('/api/emails');
  if (!res.ok) return [];
  return res.json();
}

export async function getExtractionResult(emailId) {
  const res = await fetch(`/api/emails/${emailId}/extraction`);
  if (!res.ok) return null;
  return res.json();
}

// ── Calendar ──
export async function getCalendarEvents(days = 14) {
  const res = await fetch(`/api/calendar/events?days=${days}`);
  if (!res.ok) return { events: [] };
  return res.json();
}

export async function createCalendarSchedule(data) {
  const res = await fetch('/api/calendar/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

// ── Score Calculation (client-side) ──
export function calculateScore(user) {
  if (!user) return 0;
  return (user.duels_won || 0) * 100 +
         (user.streak || 0) * 15 +
         (user.concepts_mastered || 0) * 10 +
         (user.sessions_completed || 0) * 5;
}

export function getBadges(user) {
  if (!user) return [];
  const badges = [];
  if (user.streak >= 7) badges.push('🔥');
  if (user.concepts_mastered >= 50) badges.push('🧠');
  if (user.duels_won >= 10) badges.push('⚔️');
  if (user.scanned_emails >= 20) badges.push('📬');
  if (calculateScore(user) >= 1000) badges.push('🏆');
  return badges;
}
