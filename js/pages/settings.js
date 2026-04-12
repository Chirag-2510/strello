// ═══════════════════════════════════════════
// Strello — Settings Page
// ═══════════════════════════════════════════

import { getCurrentUser, logout } from '../data-service.js';
import { showToast } from '../utils/helpers.js';

function icon(name, size = 16) {
  return `<i data-lucide="${name}" style="width:${size}px;height:${size}px"></i>`;
}

let settingsUser = null;
let activeTab = 'profile';

function getUserAvatar(user, cls = '') {
  if (!user) return '<div class="avatar">?</div>';
  if (user.avatar_url) return `<div class="avatar ${cls}"><img src="${user.avatar_url}" alt="${user.name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover"></div>`;
  return `<div class="avatar ${cls}" style="background:${user.color || '#7F56D9'}">${user.initials || '?'}</div>`;
}

export async function render(currentUser) {
  settingsUser = currentUser;

  return `
    <div class="page page-enter" id="settings-page">
      <div style="margin-bottom:var(--sp-6)">
        <h2 style="margin-bottom:var(--sp-1)">Settings</h2>
        <p style="color:var(--text-tertiary);font-size:var(--fs-sm)">Manage your account and preferences.</p>
      </div>

      <div class="settings-layout">
        <!-- Settings Nav -->
        <div class="settings-nav">
          <div class="card card--no-hover" style="padding:var(--sp-2)">
            <button class="settings-nav__item active" data-tab="profile">
              ${icon('user', 18)} Profile
            </button>

            <button class="settings-nav__item" data-tab="notifications">
              ${icon('bell', 18)} Notifications
            </button>
            <button class="settings-nav__item" data-tab="study">
              ${icon('book-open', 18)} Study Preferences
            </button>
            <button class="settings-nav__item" data-tab="appearance">
              ${icon('palette', 18)} Appearance
            </button>
            <button class="settings-nav__item" data-tab="account">
              ${icon('shield', 18)} Account & Privacy
            </button>
          </div>
        </div>

        <!-- Settings Content -->
        <div class="settings-content" id="settings-content">
          ${renderProfileTab(settingsUser)}
        </div>
      </div>
    </div>
  `;
}

// ── Tab Renderers ──

function renderProfileTab(user) {
  return `
    <div class="settings-tab" data-tab-content="profile">
      <div class="card card--no-hover">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('user', 20)} Personal Information</h3>
            <p class="settings-section-desc">Update your profile details and photo.</p>
          </div>
        </div>
        <div class="divider"></div>

        <!-- Avatar -->
        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Profile Photo</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">This will be displayed across Strello.</div>
          </div>
          <div class="settings-row__control" style="display:flex;align-items:center;gap:var(--sp-4)">
            ${getUserAvatar(user, 'avatar--xl')}
            <div style="display:flex;gap:var(--sp-2)">
              <button class="btn btn--secondary btn--sm">${icon('upload', 14)} Upload</button>
              <button class="btn btn--ghost btn--sm">Remove</button>
            </div>
          </div>
        </div>
        <div class="divider"></div>

        <!-- Name -->
        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Full Name</div>
          </div>
          <div class="settings-row__control">
            <input class="form-input" type="text" value="${user.name}" id="setting-name" style="max-width:320px">
          </div>
        </div>
        <div class="divider"></div>

        <!-- Email -->
        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Email Address</div>
          </div>
          <div class="settings-row__control">
            <input class="form-input" type="email" value="alex.chen@university.edu" id="setting-email" style="max-width:320px">
          </div>
        </div>
        <div class="divider"></div>

        <!-- University -->
        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">University</div>
          </div>
          <div class="settings-row__control">
            <input class="form-input" type="text" value="Stanford University" id="setting-university" style="max-width:320px">
          </div>
        </div>
        <div class="divider"></div>

        <!-- Major -->
        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Major / Field</div>
          </div>
          <div class="settings-row__control">
            <input class="form-input" type="text" value="Computer Science" id="setting-major" style="max-width:320px">
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:var(--sp-3);margin-top:var(--sp-6)">
          <button class="btn btn--secondary">Cancel</button>
          <button class="btn btn--primary" id="save-profile-btn">${icon('check', 16)} Save Changes</button>
        </div>
      </div>
    </div>
  `;
}



function renderNotificationsTab() {
  return `
    <div class="settings-tab" data-tab-content="notifications">
      <div class="card card--no-hover">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('bell', 20)} Notification Preferences</h3>
            <p class="settings-section-desc">Choose what notifications you receive and how.</p>
          </div>
        </div>
        <div class="divider"></div>

        ${renderToggleRow('Duel Check-in Reminders', 'Get notified before duel deadlines and check-ins.', 'notif-duels', true)}
        <div class="divider"></div>
        ${renderToggleRow('Study Session Alerts', '15-minute reminder before scheduled study sessions.', 'notif-sessions', true)}
        <div class="divider"></div>
        ${renderToggleRow('Streak Warnings', 'Alert when your streak is about to break.', 'notif-streak', true)}
        <div class="divider"></div>
        ${renderToggleRow('Inbox Scanner Results', 'Notify when email scanning is complete.', 'notif-inbox', false)}
        <div class="divider"></div>
        ${renderToggleRow('Leaderboard Changes', 'When someone overtakes your rank.', 'notif-leaderboard', true)}
        <div class="divider"></div>
        ${renderToggleRow('Weekly Progress Report', 'Sunday digest of your weekly study stats.', 'notif-weekly', true)}
      </div>

      <div class="card card--no-hover" style="margin-top:var(--sp-6)">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('mail', 20)} Email Notifications</h3>
            <p class="settings-section-desc">Control email digest frequency.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Email Digest</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">How often you receive summary emails.</div>
          </div>
          <div class="settings-row__control">
            <select class="form-select" style="max-width:200px">
              <option>Daily</option>
              <option selected>Weekly</option>
              <option>Never</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStudyTab() {
  return `
    <div class="settings-tab" data-tab-content="study">
      <div class="card card--no-hover">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('book-open', 20)} Study Preferences</h3>
            <p class="settings-section-desc">Customize how study sessions are generated and tracked.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Default Session Length</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Used when auto-generating study schedules.</div>
          </div>
          <div class="settings-row__control">
            <select class="form-select" style="max-width:200px">
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
              <option value="90" selected>90 minutes</option>
              <option value="120">120 minutes</option>
            </select>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Preferred Study Time</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">When should sessions be scheduled?</div>
          </div>
          <div class="settings-row__control">
            <select class="form-select" style="max-width:200px">
              <option value="morning" selected>Morning (8-10 AM)</option>
              <option value="afternoon">Afternoon (1-3 PM)</option>
              <option value="evening">Evening (5-7 PM)</option>
              <option value="night">Night (8-10 PM)</option>
            </select>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Max Sessions Per Day</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Limit auto-generated sessions per day.</div>
          </div>
          <div class="settings-row__control">
            <select class="form-select" style="max-width:200px">
              <option value="1">1 session</option>
              <option value="2" selected>2 sessions</option>
              <option value="3">3 sessions</option>
              <option value="4">4 sessions</option>
            </select>
          </div>
        </div>
        <div class="divider"></div>

        ${renderToggleRow('Auto-schedule after scan', 'Automatically create study sessions when concepts are extracted.', 'study-auto-schedule', false)}
        <div class="divider"></div>
        ${renderToggleRow('Spaced repetition', 'Schedule review sessions using SRS intervals.', 'study-srs', true)}
        <div class="divider"></div>
        ${renderToggleRow('Avoid calendar conflicts', 'Check Google Calendar for busy times before scheduling.', 'study-avoid-conflicts', true)}
      </div>

      <div class="card card--no-hover" style="margin-top:var(--sp-6)">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('brain', 20)} Knowledge Graph</h3>
            <p class="settings-section-desc">Configure concept tracking behavior.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Weak Concept Threshold</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Concepts below this % are flagged for review.</div>
          </div>
          <div class="settings-row__control">
            <select class="form-select" style="max-width:200px">
              <option value="0.3">30%</option>
              <option value="0.4" selected>40%</option>
              <option value="0.5">50%</option>
            </select>
          </div>
        </div>
        <div class="divider"></div>
        ${renderToggleRow('Auto-link related concepts', 'Automatically create edges between related topics.', 'graph-auto-link', true)}
      </div>
    </div>
  `;
}

function renderAppearanceTab() {
  return `
    <div class="settings-tab" data-tab-content="appearance">
      <div class="card card--no-hover">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('palette', 20)} Appearance</h3>
            <p class="settings-section-desc">Customize how Strello looks and feels.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Theme</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Choose your preferred color scheme.</div>
          </div>
          <div class="settings-row__control">
            <div style="display:flex;gap:var(--sp-3)">
              <label class="settings-theme-option settings-theme-option--active" data-theme="light">
                <div class="settings-theme-preview" style="background:#FFFFFF;border:1px solid #EAECF0">
                  <div style="width:100%;height:8px;background:#F9FAFB;border-bottom:1px solid #EAECF0"></div>
                  <div style="padding:4px;display:flex;gap:3px">
                    <div style="width:16px;height:8px;background:#EAECF0;border-radius:2px"></div>
                    <div style="flex:1;height:8px;background:#F4F3FF;border-radius:2px"></div>
                  </div>
                </div>
                <span style="font-size:var(--fs-xs);font-weight:var(--fw-medium)">Light</span>
              </label>
              <label class="settings-theme-option" data-theme="dark">
                <div class="settings-theme-preview" style="background:#1a1a2e;border:1px solid #333">
                  <div style="width:100%;height:8px;background:#16213e;border-bottom:1px solid #333"></div>
                  <div style="padding:4px;display:flex;gap:3px">
                    <div style="width:16px;height:8px;background:#333;border-radius:2px"></div>
                    <div style="flex:1;height:8px;background:rgba(127,86,217,0.2);border-radius:2px"></div>
                  </div>
                </div>
                <span style="font-size:var(--fs-xs);font-weight:var(--fw-medium);color:var(--text-tertiary)">Dark</span>
              </label>
              <label class="settings-theme-option" data-theme="system">
                <div class="settings-theme-preview" style="background:linear-gradient(135deg, #FFFFFF 50%, #1a1a2e 50%);border:1px solid #EAECF0">
                  <div style="width:100%;height:8px;background:linear-gradient(90deg, #F9FAFB 50%, #16213e 50%)"></div>
                  <div style="padding:4px;display:flex;gap:3px">
                    <div style="width:16px;height:8px;background:#EAECF0;border-radius:2px"></div>
                    <div style="flex:1;height:8px;background:#F4F3FF;border-radius:2px"></div>
                  </div>
                </div>
                <span style="font-size:var(--fs-xs);font-weight:var(--fw-medium);color:var(--text-tertiary)">System</span>
              </label>
            </div>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Accent Color</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Primary color used throughout the app.</div>
          </div>
          <div class="settings-row__control">
            <div style="display:flex;gap:var(--sp-2)" id="accent-color-picker">
              <div class="settings-color-dot" data-accent="#7F56D9" data-accent-dim="#6941C6" style="background:#7F56D9;color:#7F56D9" title="Purple"></div>
              <div class="settings-color-dot" data-accent="#15B79E" data-accent-dim="#0E9384" style="background:#15B79E;color:#15B79E" title="Teal"></div>
              <div class="settings-color-dot" data-accent="#2E90FA" data-accent-dim="#1570EF" style="background:#2E90FA;color:#2E90FA" title="Blue"></div>
              <div class="settings-color-dot" data-accent="#F04438" data-accent-dim="#D92D20" style="background:#F04438;color:#F04438" title="Red"></div>
              <div class="settings-color-dot" data-accent="#F79009" data-accent-dim="#DC6803" style="background:#F79009;color:#F79009" title="Orange"></div>
              <div class="settings-color-dot" data-accent="#12B76A" data-accent-dim="#039855" style="background:#12B76A;color:#12B76A" title="Green"></div>
            </div>
          </div>
        </div>
        <div class="divider"></div>

        ${renderToggleRow('Smooth animations', 'Enable micro-animations and transitions.', 'appearance-animations', true)}
        <div class="divider"></div>
        ${renderToggleRow('Compact mode', 'Reduce padding and spacing for more content density.', 'appearance-compact', false)}
      </div>
    </div>
  `;
}

function renderAccountTab() {
  return `
    <div class="settings-tab" data-tab-content="account">
      <div class="card card--no-hover">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('shield', 20)} Account & Privacy</h3>
            <p class="settings-section-desc">Manage your account security and data.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Change Password</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Update your account password.</div>
          </div>
          <div class="settings-row__control">
            <button class="btn btn--secondary btn--sm">${icon('lock', 14)} Change Password</button>
          </div>
        </div>
        <div class="divider"></div>

        ${renderToggleRow('Two-factor authentication', 'Add an extra layer of security to your account.', 'account-2fa', false)}
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Active Sessions</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">You're currently signed in on 1 device.</div>
          </div>
          <div class="settings-row__control">
            <button class="btn btn--secondary btn--sm">${icon('monitor', 14)} Manage Sessions</button>
          </div>
        </div>
      </div>

      <div class="card card--no-hover" style="margin-top:var(--sp-6)">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title">${icon('download', 20)} Data & Export</h3>
            <p class="settings-section-desc">Download or manage your data.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Export All Data</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Download a JSON file of all your data.</div>
          </div>
          <div class="settings-row__control">
            <button class="btn btn--secondary btn--sm" id="export-data-btn">${icon('download', 14)} Export</button>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Export Knowledge Graph</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Download graph nodes and edges as JSON.</div>
          </div>
          <div class="settings-row__control">
            <button class="btn btn--secondary btn--sm">${icon('share-2', 14)} Export Graph</button>
          </div>
        </div>
      </div>

      <div class="card card--no-hover" style="margin-top:var(--sp-6);border-color:rgba(240,68,56,0.2)">
        <div class="settings-section-header">
          <div>
            <h3 class="settings-section-title" style="color:var(--accent-danger)">${icon('alert-triangle', 20)} Danger Zone</h3>
            <p class="settings-section-desc">Irreversible actions that affect your account.</p>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium)">Reset Knowledge Graph</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Delete all nodes and edges. Study sessions are preserved.</div>
          </div>
          <div class="settings-row__control">
            <button class="btn btn--ghost btn--sm" style="color:var(--accent-danger)">Reset Graph</button>
          </div>
        </div>
        <div class="divider"></div>

        <div class="settings-row">
          <div class="settings-row__label">
            <div style="font-weight:var(--fw-medium);color:var(--accent-danger)">Delete Account</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">Permanently delete your account and all data.</div>
          </div>
          <div class="settings-row__control">
            <button class="btn btn--danger btn--sm">${icon('trash-2', 14)} Delete Account</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── Reusable Toggle Row ──

function renderToggleRow(title, desc, id, checked) {
  return `
    <div class="settings-row">
      <div class="settings-row__label">
        <div style="font-weight:var(--fw-medium)">${title}</div>
        <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">${desc}</div>
      </div>
      <div class="settings-row__control">
        <label class="toggle" for="${id}">
          <input type="checkbox" id="${id}" ${checked ? 'checked' : ''}>
          <span class="toggle__slider"></span>
        </label>
      </div>
    </div>
  `;
}

// ── Init ──

// ── Accent Color Utility ──

const ACCENT_NAMES = {
  '#7F56D9': 'Purple', '#15B79E': 'Teal',  '#2E90FA': 'Blue',
  '#F04438': 'Red',    '#F79009': 'Orange', '#12B76A': 'Green',
};

export function applyAccent(color, colorDim) {
  const root = document.documentElement;
  // Derive a light tint (~10% opacity) for backgrounds
  const glow = color + '1E'; // ~12% alpha in hex
  const light = color + '1A'; // ~10% alpha

  root.style.setProperty('--accent-primary',       color);
  root.style.setProperty('--accent-primary-dim',   colorDim || color);
  root.style.setProperty('--accent-primary-glow',  `${color}1E`);
  root.style.setProperty('--accent-primary-light', `${color}15`);
  root.style.setProperty('--gradient-primary',     `linear-gradient(135deg, ${color}, ${colorDim || color})`);
  root.style.setProperty('--gradient-hero',        `linear-gradient(135deg, ${color}, ${colorDim || color})`);
  root.style.setProperty('--shadow-glow-purple',   `0 0 0 4px ${color}20`);

  localStorage.setItem('strello-accent',     color);
  localStorage.setItem('strello-accent-dim', colorDim || color);
}

export function loadAccent() {
  const color    = localStorage.getItem('strello-accent');
  const colorDim = localStorage.getItem('strello-accent-dim');
  if (color) applyAccent(color, colorDim);
}

// ── Theme Utility ──

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('strello-theme', theme);
}

export function loadTheme() {
  const saved = localStorage.getItem('strello-theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  return saved;
}

// ── Init ──

const tabRenderers = {
  profile: () => renderProfileTab(settingsUser),
  notifications: renderNotificationsTab,
  study: renderStudyTab,
  appearance: renderAppearanceTab,
  account: renderAccountTab,
};

export async function init() {
  // Tab switching
  document.querySelectorAll('.settings-nav__item').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      activeTab = tab;

      document.querySelectorAll('.settings-nav__item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const content = document.getElementById('settings-content');
      content.innerHTML = tabRenderers[tab]();

      // Re-render Lucide icons
      if (window.lucide) lucide.createIcons();

      // Re-bind handlers
      bindTabHandlers(tab);
    });
  });

  bindTabHandlers('profile');
}

function bindTabHandlers(tab) {
  if (tab === 'profile') {
    document.getElementById('save-profile-btn')?.addEventListener('click', () => {
      showToast('Profile Saved', 'Your profile has been updated successfully.', 'success');
    });
  }

  if (tab === 'account') {
    document.getElementById('export-data-btn')?.addEventListener('click', () => {
      showToast('Export Started', 'Your data export is being prepared...', 'info');
    });
  }

  if (tab === 'appearance') {
    // Mark active theme
    const currentTheme = localStorage.getItem('strello-theme') || 'light';
    document.querySelectorAll('.settings-theme-option').forEach(opt => {
      opt.classList.toggle('settings-theme-option--active', opt.dataset.theme === currentTheme);
    });

    // Wire theme selection
    document.querySelectorAll('.settings-theme-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const theme = opt.dataset.theme;
        applyTheme(theme);
        document.querySelectorAll('.settings-theme-option').forEach(o =>
          o.classList.toggle('settings-theme-option--active', o.dataset.theme === theme)
        );
        const labels = { light: 'Light', dark: 'Dark', system: 'System' };
        showToast('Theme Changed', `${labels[theme]} theme applied.`, 'success');
      });
    });

    // Mark active accent
    const currentAccent = localStorage.getItem('strello-accent') || '#7F56D9';
    document.querySelectorAll('.settings-color-dot').forEach(dot => {
      dot.classList.toggle('settings-color-dot--active', dot.dataset.accent === currentAccent);
    });

    // Wire accent selection
    document.querySelectorAll('.settings-color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const color    = dot.dataset.accent;
        const colorDim = dot.dataset.accentDim;
        applyAccent(color, colorDim);

        document.querySelectorAll('.settings-color-dot').forEach(d =>
          d.classList.toggle('settings-color-dot--active', d.dataset.accent === color)
        );

        const name = ACCENT_NAMES[color] || 'Custom';
        showToast('Accent Updated', `${name} accent applied.`, 'success');
      });
    });
  }

  // Toggle handlers
  document.querySelectorAll('.toggle input[type="checkbox"]').forEach(toggle => {
    toggle.addEventListener('change', () => {
      const label = toggle.closest('.settings-row').querySelector('[style*="font-weight"]')?.textContent;
      showToast('Setting Updated', `${label} has been ${toggle.checked ? 'enabled' : 'disabled'}.`, 'success');
    });
  });
}


