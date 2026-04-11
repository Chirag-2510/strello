// ═══════════════════════════════════════════
// ScholarSync — Express Server + Google Calendar API
// ═══════════════════════════════════════════

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const { google } = require('googleapis');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'scholarsync-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,       // set true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000  // 24 hours
  }
}));

// Serve static files (your existing frontend)
app.use(express.static(path.join(__dirname)));

// ── Google OAuth2 Setup ──
function createOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

// Helper: get an authenticated OAuth2 client from session tokens
function getAuthClient(req) {
  if (!req.session.tokens) return null;
  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials(req.session.tokens);

  // Auto-refresh: if token is expired, googleapis will refresh it
  oauth2Client.on('tokens', (newTokens) => {
    // Merge new tokens (refresh token is only sent on first auth)
    req.session.tokens = { ...req.session.tokens, ...newTokens };
  });

  return oauth2Client;
}

// Middleware: require authentication
function requireAuth(req, res, next) {
  if (!req.session.tokens) {
    return res.status(401).json({ error: 'Not authenticated. Please connect Google Calendar first.' });
  }
  next();
}

// ══════════════════════════════════════
// AUTH ROUTES
// ══════════════════════════════════════

// GET /auth/google — Start OAuth2 flow
app.get('/auth/google', (req, res) => {
  const oauth2Client = createOAuth2Client();
  const scopes = [
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events'
  ];

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',      // Get refresh token
    prompt: 'consent',           // Always show consent screen (ensures refresh token)
    scope: scopes,
  });

  res.redirect(authUrl);
});

// GET /auth/google/callback — Handle OAuth2 callback
app.get('/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    console.error('OAuth error:', error);
    return res.redirect('/#schedule?auth=error&message=' + encodeURIComponent(error));
  }

  if (!code) {
    return res.redirect('/#schedule?auth=error&message=No+authorization+code+received');
  }

  try {
    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Store tokens in session
    req.session.tokens = tokens;

    // Get user email for display
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    req.session.userEmail = userInfo.data.email;
    req.session.userName = userInfo.data.name;

    console.log(`✅ Google Calendar connected for: ${userInfo.data.email}`);
    res.redirect('/#schedule?auth=success');
  } catch (err) {
    console.error('Token exchange error:', err.message);
    res.redirect('/#schedule?auth=error&message=' + encodeURIComponent(err.message));
  }
});

// GET /api/auth/status — Check if user is authenticated
app.get('/api/auth/status', (req, res) => {
  if (req.session.tokens) {
    res.json({
      authenticated: true,
      email: req.session.userEmail || null,
      name: req.session.userName || null,
    });
  } else {
    res.json({ authenticated: false });
  }
});

// POST /api/auth/logout — Clear session
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ success: true });
  });
});

// ══════════════════════════════════════
// CALENDAR API ROUTES
// ══════════════════════════════════════

// GET /api/calendar/events — Fetch events from Google Calendar
app.get('/api/calendar/events', requireAuth, async (req, res) => {
  try {
    const auth = getAuthClient(req);
    const calendar = google.calendar({ version: 'v3', auth });

    // Look ahead 14 days by default (or use query params)
    const daysAhead = parseInt(req.query.days) || 14;
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin,
      timeMax,
      maxResults: 50,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = (response.data.items || []).map(event => ({
      id: event.id,
      title: event.summary || '(No title)',
      description: event.description || '',
      start: event.start.dateTime || event.start.date,
      end: event.end.dateTime || event.end.date,
      allDay: !event.start.dateTime,
      location: event.location || '',
      htmlLink: event.htmlLink,
      status: event.status,
      colorId: event.colorId,
      // Flag ScholarSync events by checking title prefix
      isScholarSync: (event.summary || '').includes('ScholarSync'),
    }));

    res.json({
      success: true,
      count: events.length,
      timeRange: { from: timeMin, to: timeMax },
      events,
    });
  } catch (err) {
    console.error('Calendar fetch error:', err.message);

    // Handle token expiry
    if (err.code === 401 || err.message.includes('invalid_grant')) {
      req.session.destroy(() => {});
      return res.status(401).json({
        error: 'Session expired. Please reconnect Google Calendar.',
        code: 'TOKEN_EXPIRED',
      });
    }

    res.status(500).json({ error: 'Failed to fetch calendar events', details: err.message });
  }
});

// POST /api/calendar/events — Create a new study session event
app.post('/api/calendar/events', requireAuth, async (req, res) => {
  try {
    const auth = getAuthClient(req);
    const calendar = google.calendar({ version: 'v3', auth });
    const { title, description, startTime, duration, concepts } = req.body;

    // Validate required fields
    if (!title || !startTime || !duration) {
      return res.status(400).json({ error: 'Missing required fields: title, startTime, duration' });
    }

    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60 * 1000);

    // Build event description with concepts
    let eventDescription = description || '';
    if (concepts && concepts.length > 0) {
      eventDescription += `\n\n📝 Concepts to cover:\n${concepts.map(c => `• ${c}`).join('\n')}`;
    }
    eventDescription += '\n\n— Created by ScholarSync 📚';

    const event = {
      summary: `📚 ScholarSync: ${title}`,
      description: eventDescription,
      start: {
        dateTime: start.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: end.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 30 },
        ],
      },
      colorId: '1', // Lavender color in Google Calendar
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    console.log(`📅 Created event: ${response.data.summary} (${response.data.id})`);

    res.json({
      success: true,
      event: {
        id: response.data.id,
        title: response.data.summary,
        start: response.data.start.dateTime,
        end: response.data.end.dateTime,
        htmlLink: response.data.htmlLink,
      },
    });
  } catch (err) {
    console.error('Event creation error:', err.message);
    res.status(500).json({ error: 'Failed to create calendar event', details: err.message });
  }
});

// POST /api/calendar/schedule — Generate a full study schedule (multiple events)
app.post('/api/calendar/schedule', requireAuth, async (req, res) => {
  try {
    const auth = getAuthClient(req);
    const calendar = google.calendar({ version: 'v3', auth });
    const { topic, subject, deadline, sessionDuration, preferredTime, concepts } = req.body;

    if (!topic || !deadline) {
      return res.status(400).json({ error: 'Missing required fields: topic, deadline' });
    }

    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysUntilDeadline = Math.ceil((deadlineDate - now) / (24 * 60 * 60 * 1000));

    if (daysUntilDeadline <= 0) {
      return res.status(400).json({ error: 'Deadline must be in the future' });
    }

    // Determine number of sessions: one every 2 days, minimum 2
    const numSessions = Math.max(2, Math.min(Math.floor(daysUntilDeadline / 2), 7));

    // Distribute concepts across sessions
    const allConcepts = concepts || [];
    const conceptsPerSession = Math.ceil(allConcepts.length / numSessions) || 0;

    // Determine session times based on preference
    const getSessionHour = (pref) => {
      if (pref === 'morning') return 8 + Math.floor(Math.random() * 2); // 8-9 AM
      if (pref === 'evening') return 17 + Math.floor(Math.random() * 2); // 5-6 PM
      return Math.random() > 0.5 ? 8 : 17; // Both
    };

    // First, check for busy times to avoid conflicts
    const busyCheck = await calendar.freebusy.query({
      resource: {
        timeMin: now.toISOString(),
        timeMax: deadlineDate.toISOString(),
        items: [{ id: 'primary' }],
      },
    });
    const busyPeriods = busyCheck.data.calendars.primary.busy || [];

    const createdEvents = [];
    const duration = parseInt(sessionDuration) || 60;

    for (let i = 0; i < numSessions; i++) {
      // Space sessions evenly
      const dayOffset = Math.round((i + 1) * daysUntilDeadline / (numSessions + 1));
      const sessionDate = new Date(now);
      sessionDate.setDate(sessionDate.getDate() + dayOffset);
      sessionDate.setHours(getSessionHour(preferredTime), 0, 0, 0);

      const sessionEnd = new Date(sessionDate.getTime() + duration * 60 * 1000);

      // Check if this time is busy
      const isBusy = busyPeriods.some(busy => {
        const busyStart = new Date(busy.start);
        const busyEnd = new Date(busy.end);
        return sessionDate < busyEnd && sessionEnd > busyStart;
      });

      // If busy, try shifting by 2 hours
      if (isBusy) {
        sessionDate.setHours(sessionDate.getHours() + 2);
        sessionEnd.setHours(sessionEnd.getHours() + 2);
      }

      // Get concepts for this session
      const sessionConcepts = allConcepts.slice(
        i * conceptsPerSession,
        (i + 1) * conceptsPerSession
      );

      let desc = subject ? `Subject: ${subject}\n` : '';
      if (sessionConcepts.length > 0) {
        desc += `\n📝 Concepts to cover:\n${sessionConcepts.map(c => `• ${c}`).join('\n')}`;
      }
      desc += '\n\n— Created by ScholarSync 📚';

      const event = {
        summary: `📚 ScholarSync: ${topic} — Session ${i + 1}`,
        description: desc,
        start: {
          dateTime: sessionDate.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: sessionEnd.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        reminders: {
          useDefault: false,
          overrides: [{ method: 'popup', minutes: 30 }],
        },
        colorId: '1',
      };

      const response = await calendar.events.insert({
        calendarId: 'primary',
        resource: event,
      });

      createdEvents.push({
        id: response.data.id,
        title: response.data.summary,
        start: response.data.start.dateTime,
        end: response.data.end.dateTime,
        concepts: sessionConcepts,
        htmlLink: response.data.htmlLink,
      });
    }

    console.log(`📅 Created ${createdEvents.length} study sessions for "${topic}"`);

    res.json({
      success: true,
      sessions_created: createdEvents.length,
      first_session: createdEvents[0]?.start,
      events: createdEvents,
    });
  } catch (err) {
    console.error('Schedule generation error:', err.message);
    res.status(500).json({ error: 'Failed to generate study schedule', details: err.message });
  }
});

// DELETE /api/calendar/events/:eventId — Delete a calendar event
app.delete('/api/calendar/events/:eventId', requireAuth, async (req, res) => {
  try {
    const auth = getAuthClient(req);
    const calendar = google.calendar({ version: 'v3', auth });

    await calendar.events.delete({
      calendarId: 'primary',
      eventId: req.params.eventId,
    });

    res.json({ success: true, deleted: req.params.eventId });
  } catch (err) {
    console.error('Event deletion error:', err.message);
    res.status(500).json({ error: 'Failed to delete event', details: err.message });
  }
});

// ── Catch-all: serve index.html for SPA routes ──
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║                                          ║');
  console.log('  ║   📚 ScholarSync Server Running          ║');
  console.log(`  ║   http://localhost:${PORT}                  ║`);
  console.log('  ║                                          ║');
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'PASTE_YOUR_CLIENT_ID_HERE') {
    console.log('  ║   ✅ Google Calendar API configured      ║');
  } else {
    console.log('  ║   ⚠️  Set GOOGLE_CLIENT_ID in .env       ║');
  }
  console.log('  ║                                          ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
