// ═══════════════════════════════════════════
// Strello — Study Schedule Page
// (with Google Calendar API integration)
// ═══════════════════════════════════════════

import { getSessions, getGraphNodes } from '../data-service.js';
import { formatTime, getDayName, isToday, showToast } from '../utils/helpers.js';

let googleConnected = false;
let googleEmail = '';
let calendarEvents = [];
let loadedSessions = [];

export async function render() {
  const now = new Date();
  const weekDays = [];
  for (let i = -1; i < 6; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    weekDays.push(d);
  }

  const timeSlots = [];
  for (let h = 7; h <= 21; h++) timeSlots.push(h);

  return `
    <div class="page page-enter" id="schedule-page">
      <!-- Google Calendar Connection Banner -->
      <div class="card card--no-hover" id="gcal-banner" style="margin-bottom:var(--sp-6);border-color:var(--border-accent)">
        <div id="gcal-banner-content">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="display:flex;align-items:center;gap:var(--sp-3)">
              <span style="font-size:1.5rem"><i data-lucide="calendar" style="width:24px;height:24px;color:var(--accent-primary)"></i></span>
              <div>
                <div style="font-weight:600" id="gcal-status-title">Google Calendar</div>
                <div style="font-size:var(--fs-xs);color:var(--text-tertiary)" id="gcal-status-text">Loading connection status...</div>
              </div>
            </div>
            <div id="gcal-action-area"></div>
          </div>
        </div>
      </div>

      <div class="schedule-layout">
        <!-- Calendar View -->
        <div>
          <div class="card card--no-hover" style="padding:var(--sp-4)">
            <div class="section-header" style="padding:0 var(--sp-2) var(--sp-4)">
              <h3 class="section-title"><i data-lucide="calendar" style="width:18px;height:18px"></i> Weekly Schedule</h3>
              <div style="display:flex;gap:var(--sp-2)">
                <span class="badge badge--purple">Study</span>
                <span class="badge badge--cyan">Google Cal</span>
                <span class="badge badge--red">Check-in</span>
              </div>
            </div>
            <div class="calendar-week" id="calendar-grid">
              <!-- Header row -->
              <div class="calendar-header" style="border-bottom:1px solid var(--border-subtle)"></div>
              ${weekDays.map(d => `
                <div class="calendar-header ${isToday(d.toISOString()) ? 'today' : ''}" style="border-bottom:1px solid var(--border-subtle)">
                  <div>${getDayName(d.toISOString())}</div>
                  <div style="font-size:var(--fs-lg);font-weight:700;${isToday(d.toISOString()) ? 'color:var(--accent-primary)' : ''}">${d.getDate()}</div>
                </div>
              `).join('')}

              <!-- Time grid -->
              ${timeSlots.map(hour => `
                <div class="calendar-time">${hour > 12 ? hour - 12 : hour}${hour >= 12 ? 'pm' : 'am'}</div>
                ${weekDays.map(day => {
                  const cellDate = new Date(day);
                  cellDate.setHours(hour, 0, 0, 0);
                  return `<div class="calendar-cell" data-date="${cellDate.toISOString()}" data-hour="${hour}" data-day="${day.getDate()}-${day.getMonth()}"></div>`;
                }).join('')}
              `).join('')}
            </div>
          </div>

          <!-- Events List -->
          <div class="card card--no-hover" style="margin-top:var(--sp-6)">
            <div class="section-header">
              <h3 class="section-title" id="events-list-title"><i data-lucide="list" style="width:18px;height:18px"></i> All Sessions</h3>
              <button class="btn btn--secondary btn--sm" id="refresh-events-btn" style="display:none"><i data-lucide="refresh-cw" style="width:14px;height:14px"></i> Refresh</button>
            </div>
            <div id="events-list-body">
              <div style="text-align:center;padding:var(--sp-6);color:var(--text-tertiary);font-size:var(--fs-sm)">
                <i data-lucide="loader-2" style="width:18px;height:18px;animation:spin 1s linear infinite"></i>
                Loading sessions...
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar: Create Schedule -->
        <div class="schedule-sidebar">
          <div class="card card--no-hover">
            <h3 class="section-title" style="margin-bottom:var(--sp-5)"><i data-lucide="plus" style="width:18px;height:18px"></i> Create Study Schedule</h3>
            <div class="schedule-form__group">
              <label class="form-label">Topic</label>
              <input class="form-input" type="text" placeholder="e.g. Backpropagation" id="schedule-topic">
            </div>
            <div class="schedule-form__group">
              <label class="form-label">Subject</label>
              <select class="form-select" id="schedule-subject">
                <option value="">Loading subjects...</option>
              </select>
            </div>
            <div class="schedule-form__group">
              <label class="form-label">Deadline</label>
              <input class="form-input" type="date" id="schedule-deadline">
            </div>
            <div class="schedule-form__group">
              <label class="form-label">Session Length</label>
              <select class="form-select" id="schedule-duration">
                <option value="60">60 minutes</option>
                <option value="90" selected>90 minutes</option>
              </select>
            </div>
            <div class="schedule-form__group">
              <label class="form-label">Preferred Time</label>
              <select class="form-select" id="schedule-time">
                <option value="morning">Morning (8-10 AM)</option>
                <option value="evening">Evening (5-7 PM)</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div class="schedule-form__group">
              <label class="form-label">Concepts (comma-separated)</label>
              <input class="form-input" type="text" placeholder="e.g. Gradient Descent, Loss Functions" id="schedule-concepts">
            </div>
            <button class="btn btn--primary btn--lg w-full" id="generate-schedule-btn" style="margin-top:var(--sp-4)">
              <i data-lucide="sparkles" style="width:16px;height:16px"></i> Generate Schedule
            </button>
            <div id="schedule-result" style="margin-top:var(--sp-4)"></div>
          </div>

          <!-- Stats -->
          <div class="card card--no-hover">
            <h4 class="section-title" style="margin-bottom:var(--sp-4)"><i data-lucide="bar-chart-3" style="width:18px;height:18px"></i> This Week</h4>
            <div style="display:flex;flex-direction:column;gap:var(--sp-3)">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:var(--fs-sm);color:var(--text-secondary)">Strello Sessions</span>
                <span style="font-size:var(--fs-lg);font-weight:800;color:var(--accent-primary)" id="stat-ss-count">—</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:var(--fs-sm);color:var(--text-secondary)">Google Cal Events</span>
                <span style="font-size:var(--fs-lg);font-weight:800;color:var(--accent-secondary)" id="stat-gcal-count">—</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:var(--fs-sm);color:var(--text-secondary)">Total Hours</span>
                <span style="font-size:var(--fs-lg);font-weight:800;color:var(--accent-warning)" id="stat-hours">—</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSessionList() {
  const now = new Date();
  if (!loadedSessions.length) {
    return `<div style="text-align:center;padding:var(--sp-6);color:var(--text-tertiary);font-size:var(--fs-sm)">No sessions yet. Create one using the form!</div>`;
  }
  return loadedSessions
    .sort((a, b) => new Date(a.session_date) - new Date(b.session_date))
    .map(session => {
      const isPast = new Date(session.session_date) < now;
      return `
        <div class="activity-item" style="opacity:${isPast && !session.completed ? '0.5' : '1'}">
          <div class="activity-item__icon" style="background:${session.type === 'checkin' ? '#FEF3F2' : '#F4F3FF'}">
            ${session.type === 'checkin' ? '<i data-lucide="alert-circle" style="width:16px;height:16px;color:var(--accent-danger)"></i>' : session.completed ? '<i data-lucide="check-circle" style="width:16px;height:16px;color:var(--accent-success)"></i>' : '<i data-lucide="book-open" style="width:16px;height:16px;color:var(--accent-primary)"></i>'}
          </div>
          <div class="activity-item__text">
            <strong>${session.topic}</strong>
            <br><span style="font-size:var(--fs-xs);color:var(--text-tertiary)">
              ${(session.concepts || []).length > 0 ? (session.concepts || []).slice(0, 3).join(', ') : 'General session'}
            </span>
          </div>
          <div style="text-align:right">
            <div style="font-size:var(--fs-sm);font-weight:600">${formatTime(session.session_date)}</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">${getDayName(session.session_date)} ${new Date(session.session_date).getDate()}</div>
          </div>
          <span class="badge ${session.completed ? 'badge--green' : isPast ? 'badge--red' : 'badge--purple'}" style="font-size:var(--fs-xs)">
            ${session.completed ? 'Done' : isPast ? 'Missed' : `${session.duration}min`}
          </span>
        </div>`;
    }).join('');
}

function renderSessionsOnCalendar() {
  loadedSessions.forEach(session => {
    const start = new Date(session.session_date);
    const hour = start.getHours();
    const dayKey = `${start.getDate()}-${start.getMonth()}`;
    const cells = document.querySelectorAll('.calendar-cell');
    cells.forEach(cell => {
      if (parseInt(cell.dataset.hour) === hour && cell.dataset.day === dayKey) {
        const height = Math.max((session.duration || 60) / 60 * 58, 28);
        const typeClass = session.type === 'checkin' ? 'calendar-event--checkin' : 'calendar-event--study';
        const el = document.createElement('div');
        el.className = `calendar-event ${typeClass}`;
        el.style.cssText = `top:2px;height:${height}px`;
        el.title = session.title;
        el.innerHTML = `<div style="font-size:10px;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${session.type === 'checkin' ? '🔴' : '📚'} ${session.topic}</div>${height > 35 ? `<div style="font-size:9px;opacity:0.7">${session.duration}min</div>` : ''}`;
        cell.appendChild(el);
      }
    });
  });
}

function renderGoogleEventsList(events) {
  if (!events.length) return `<div style="text-align:center;padding:var(--sp-6);color:var(--text-tertiary)">No upcoming Google Calendar events found.</div>`;
  return events.map(event => {
    const start = new Date(event.start);
    const end   = new Date(event.end);
    const durationMins = Math.round((end - start) / 60000);
    const isPast = start < new Date();
    return `
      <div class="activity-item" style="opacity:${isPast ? '0.6' : '1'}">
        <div class="activity-item__icon" style="background:${event.isStrello ? '#F4F3FF' : '#F0FDF9'}">${event.isStrello ? '📚' : '📅'}</div>
        <div class="activity-item__text">
          <strong>${event.title}</strong>
          ${event.description ? `<br><span style="font-size:var(--fs-xs);color:var(--text-tertiary)">${event.description.substring(0, 80)}${event.description.length > 80 ? '…' : ''}</span>` : ''}
        </div>
        <div style="text-align:right">
          <div style="font-size:var(--fs-sm);font-weight:600">${event.allDay ? 'All Day' : formatTime(event.start)}</div>
          <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">${getDayName(event.start)} ${start.getDate()}</div>
        </div>
        <span class="badge ${event.isStrello ? 'badge--purple' : 'badge--cyan'}" style="font-size:var(--fs-xs)">${event.allDay ? 'All Day' : `${durationMins}min`}</span>
      </div>`;
  }).join('');
}

export async function init() {
  if (window.lucide) lucide.createIcons();

  // Set default deadline
  const deadline = document.getElementById('schedule-deadline');
  if (deadline) {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    deadline.value = d.toISOString().split('T')[0];
  }

  // Load sessions and render
  loadedSessions = await getSessions();
  const listBody = document.getElementById('events-list-body');
  if (listBody) listBody.innerHTML = renderSessionList();
  if (window.lucide) lucide.createIcons();

  // Render sessions on calendar grid
  renderSessionsOnCalendar();

  // Update session count
  const ssCount = document.getElementById('stat-ss-count');
  if (ssCount) ssCount.textContent = loadedSessions.length;

  // Populate subject select dynamically from graph nodes
  try {
    const nodes = await getGraphNodes();
    const subjects = [...new Set(nodes.map(n => n.subject).filter(Boolean))].sort();
    const subjectSelect = document.getElementById('schedule-subject');
    if (subjectSelect) {
      subjectSelect.innerHTML = '<option value="">Select subject...</option>' +
        subjects.map(s => `<option value="${s}">${s}</option>`).join('') +
        '<option value="__custom">+ Custom subject...</option>';

      subjectSelect.addEventListener('change', () => {
        if (subjectSelect.value === '__custom') {
          const custom = prompt('Enter subject name:');
          if (custom?.trim()) {
            const opt = new Option(custom.trim(), custom.trim(), true, true);
            subjectSelect.insertBefore(opt, subjectSelect.lastElementChild);
            subjectSelect.value = custom.trim();
          } else {
            subjectSelect.value = '';
          }
        }
      });
    }
  } catch (_) {
    const subjectSelect = document.getElementById('schedule-subject');
    if (subjectSelect) subjectSelect.innerHTML = '<option value="">No subjects yet — add nodes to graph first</option>';
  }

  // Google auth check
  await checkGoogleAuth();
  handleAuthRedirect();

  document.getElementById('generate-schedule-btn')?.addEventListener('click', handleGenerateSchedule);
  document.getElementById('refresh-events-btn')?.addEventListener('click', fetchGoogleEvents);
}

// ── Google Auth ──

async function checkGoogleAuth() {
  try {
    const res  = await fetch('/api/auth/status');
    const data = await res.json();
    googleConnected = data.authenticated;
    googleEmail     = data.email || '';
    updateAuthBanner();
    if (googleConnected) await fetchGoogleEvents();
  } catch (_) {
    updateAuthBanner();
  }
}

function updateAuthBanner() {
  const title  = document.getElementById('gcal-status-title');
  const text   = document.getElementById('gcal-status-text');
  const action = document.getElementById('gcal-action-area');
  if (!title || !text || !action) return;

  if (googleConnected) {
    title.textContent = '✅ Google Calendar Connected';
    text.textContent  = `Signed in as ${googleEmail}`;
    action.innerHTML  = `
      <div style="display:flex;gap:var(--sp-2)">
        <button class="btn btn--secondary btn--sm" id="gcal-refresh-btn">🔄 Refresh</button>
        <button class="btn btn--ghost btn--sm" id="gcal-disconnect-btn">Disconnect</button>
      </div>`;
    document.getElementById('gcal-refresh-btn')?.addEventListener('click', fetchGoogleEvents);
    document.getElementById('gcal-disconnect-btn')?.addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      googleConnected = false; calendarEvents = [];
      updateAuthBanner();
      showToast('Disconnected', 'Google Calendar disconnected.', 'info');
    });
    const refreshBtn = document.getElementById('refresh-events-btn');
    if (refreshBtn) refreshBtn.style.display = 'inline-flex';
    const banner = document.getElementById('gcal-banner');
    if (banner) banner.style.borderColor = '#ABEFC6';
  } else {
    title.textContent = '📅 Google Calendar';
    text.textContent  = 'Connect to see real events and create study sessions.';
    action.innerHTML  = `<a href="/auth/google" class="btn btn--primary btn--sm btn--pill">🔗 Connect Google Calendar</a>`;
    const banner = document.getElementById('gcal-banner');
    if (banner) banner.style.borderColor = 'var(--border-accent)';
  }
}

function handleAuthRedirect() {
  const hash   = window.location.hash;
  const params = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
  if (params.get('auth') === 'success') {
    showToast('Connected! 🎉', 'Google Calendar connected. Loading events…', 'success');
    window.location.hash = '#schedule';
  } else if (params.get('auth') === 'error') {
    showToast('Connection Failed', params.get('message') || 'Could not connect.', 'error');
    window.location.hash = '#schedule';
  }
}

// ── Google Calendar Data ──

async function fetchGoogleEvents() {
  if (!googleConnected) return;
  showToast('Loading', 'Fetching Google Calendar events…', 'info');
  try {
    const res = await fetch('/api/calendar/events?days=14');
    if (res.status === 401) {
      googleConnected = false; updateAuthBanner();
      showToast('Session Expired', 'Please reconnect Google Calendar.', 'warning'); return;
    }
    const data = await res.json();
    if (data.success) {
      calendarEvents = data.events;
      renderGoogleEventsOnCalendar();
      updateEventsList();
      updateStats();
      showToast('Calendar Synced', `Loaded ${data.count} events from Google Calendar.`, 'success');
    }
  } catch (err) {
    showToast('Error', 'Failed to load calendar events.', 'error');
  }
}

function renderGoogleEventsOnCalendar() {
  calendarEvents.forEach(event => {
    if (event.allDay) return;
    const start = new Date(event.start);
    const end   = new Date(event.end);
    const hour  = start.getHours();
    const durationMins = (end - start) / 60000;
    const dayKey = `${start.getDate()}-${start.getMonth()}`;

    document.querySelectorAll('.calendar-cell').forEach(cell => {
      if (parseInt(cell.dataset.hour) === hour && cell.dataset.day === dayKey) {
        const height       = Math.max(durationMins / 60 * 58, 28);
        const minuteOffset = start.getMinutes() / 60 * 58;
        const el = document.createElement('div');
        el.className = `calendar-event ${event.isStrello ? 'calendar-event--study' : 'calendar-event--gcal'}`;
        el.style.cssText = `top:${2 + minuteOffset}px;height:${height}px`;
        el.title = event.title;
        el.innerHTML = `<div style="font-size:10px;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${event.isStrello ? '📚' : '📅'} ${event.title.replace('📚 Strello: ', '')}</div>${height > 35 ? `<div style="font-size:9px;opacity:0.7">${Math.round(durationMins)}min</div>` : ''}`;
        cell.appendChild(el);
      }
    });
  });
}

function updateEventsList() {
  const title = document.getElementById('events-list-title');
  const body  = document.getElementById('events-list-body');
  if (calendarEvents.length > 0) {
    if (title) title.innerHTML = `<i data-lucide="list" style="width:18px;height:18px"></i> Google Calendar Events (${calendarEvents.length})`;
    if (body)  body.innerHTML  = renderGoogleEventsList(calendarEvents);
    if (window.lucide) lucide.createIcons();
  }
}

function updateStats() {
  const gcalCount = document.getElementById('stat-gcal-count');
  const hoursEl   = document.getElementById('stat-hours');
  if (gcalCount) gcalCount.textContent = calendarEvents.length;
  const totalMins = calendarEvents.reduce((sum, e) => {
    if (e.allDay) return sum;
    return sum + (new Date(e.end) - new Date(e.start)) / 60000;
  }, 0);
  if (hoursEl) hoursEl.textContent = (totalMins / 60).toFixed(1);
}

// ── Schedule Generation ──

async function handleGenerateSchedule() {
  const topic       = document.getElementById('schedule-topic')?.value?.trim();
  const subject     = document.getElementById('schedule-subject')?.value;
  const deadlineVal = document.getElementById('schedule-deadline')?.value;
  const duration    = document.getElementById('schedule-duration')?.value;
  const time        = document.getElementById('schedule-time')?.value;
  const conceptsRaw = document.getElementById('schedule-concepts')?.value;
  const resultDiv   = document.getElementById('schedule-result');

  if (!topic)       { showToast('Missing Topic',    'Please enter a topic.',     'warning'); return; }
  if (!deadlineVal) { showToast('Missing Deadline', 'Please set a deadline.',    'warning'); return; }

  const concepts = conceptsRaw ? conceptsRaw.split(',').map(c => c.trim()).filter(Boolean) : [];

  if (googleConnected) {
    resultDiv.innerHTML = `<div style="text-align:center;padding:var(--sp-4)"><div style="animation:float 1.5s ease-in-out infinite;font-size:1.5rem;margin-bottom:var(--sp-2)">📅</div><div style="font-size:var(--fs-sm);color:var(--text-secondary)">Creating events in Google Calendar…</div></div>`;
    try {
      const res  = await fetch('/api/calendar/schedule', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, subject, deadline: deadlineVal, sessionDuration: parseInt(duration), preferredTime: time, concepts }),
      });
      const data = await res.json();
      if (data.success) {
        resultDiv.innerHTML = `
          <div class="card card--compact" style="background:#ECFDF3;border-color:#ABEFC6">
            <div style="font-size:var(--fs-sm);font-weight:600;color:var(--accent-success);margin-bottom:var(--sp-2)">✅ ${data.sessions_created} sessions created!</div>
            ${data.events.map((e, i) => `<div style="font-size:var(--fs-xs);color:var(--text-secondary);padding:2px 0">Session ${i + 1}: ${new Date(e.start).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>`).join('')}
            <a href="${data.events[0]?.htmlLink}" target="_blank" style="font-size:var(--fs-xs);color:var(--accent-primary);display:inline-block;margin-top:var(--sp-2)">Open in Google Calendar →</a>
          </div>`;
        showToast('Schedule Created! 📅', `${data.sessions_created} sessions added to Google Calendar.`, 'success');
        await fetchGoogleEvents();
      } else throw new Error(data.error || 'Unknown error');
    } catch (err) {
      resultDiv.innerHTML = `<div style="font-size:var(--fs-xs);color:var(--accent-danger)">❌ ${err.message}</div>`;
      showToast('Error', 'Failed to create schedule. ' + err.message, 'error');
    }
  } else {
    showToast('Schedule Preview', `Connect Google Calendar to create real events for "${topic}"!`, 'info');
    resultDiv.innerHTML = `<div style="font-size:var(--fs-xs);color:var(--text-tertiary);text-align:center;padding:var(--sp-3)">💡 Connect Google Calendar to create real events</div>`;
  }
}
