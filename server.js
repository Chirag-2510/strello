// ═══════════════════════════════════════════
// Strello — Express Server
// Google Auth + Supabase + Calendar API
// ═══════════════════════════════════════════

require('dotenv').config();
const express = require('express');
const session = require('express-session');
const { google } = require('googleapis');
const path = require('path');
const { supabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'strello-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000  // 7 days
  }
}));

// Serve static files (css/, js/, etc. are in the project root)
app.use(express.static(path.join(__dirname)));

// ── Google OAuth2 ──
function createOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

function getAuthClient(req) {
  if (!req.session.tokens) return null;
  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials(req.session.tokens);
  oauth2Client.on('tokens', (newTokens) => {
    req.session.tokens = { ...req.session.tokens, ...newTokens };
  });
  return oauth2Client;
}

// Auth middleware — checks for logged-in user
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  next();
}

// DB middleware — checks supabase is configured
function requireDB(req, res, next) {
  if (!supabase) {
    return res.status(503).json({ error: 'Database not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env' });
  }
  next();
}

// ══════════════════════════════════════
// AUTH ROUTES
// ══════════════════════════════════════

// Landing page (unauthenticated)
app.get('/', (req, res) => {
  if (req.session.userId) {
    return res.sendFile(path.join(__dirname, 'app.html'));
  }
  res.sendFile(path.join(__dirname, 'landing.html'));
});

// Start Google OAuth
app.get('/auth/google', (req, res) => {
  const oauth2Client = createOAuth2Client();
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
      'https://www.googleapis.com/auth/gmail.readonly',
    ],
  });
  res.redirect(authUrl);
});

// Google OAuth callback — find or create user
app.get('/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error || !code) {
    return res.redirect('/?auth=error');
  }

  try {
    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Get Google profile
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data: profile } = await oauth2.userinfo.get();

    // Find or create user in Supabase
    let { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('google_id', profile.id)
      .single();

    if (!user) {
      // Create new user
      const initials = profile.name
        .split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      const colors = ['#7F56D9', '#15B79E', '#F79009', '#EE46BC', '#2E90FA', '#F04438'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      const { data: newUser, error: insertErr } = await supabase
        .from('users')
        .insert({
          google_id: profile.id,
          name: profile.name,
          email: profile.email,
          avatar_url: profile.picture || '',
          initials,
          color,
          online: true,
        })
        .select()
        .single();

      if (insertErr) throw insertErr;
      user = newUser;

      // Seed starter activity
      await supabase.from('activity_feed').insert({
        user_id: user.id,
        icon: 'user-plus',
        text: `<strong>${user.name}</strong> joined Strello!`,
        time_label: 'just now',
        type: 'general',
      });

      console.log(`✅ New user created: ${user.name} (${user.email})`);
    } else {
      // Update online status
      await supabase.from('users').update({ online: true, updated_at: new Date().toISOString() }).eq('id', user.id);
      console.log(`✅ User logged in: ${user.name} (${user.email})`);
    }

    // Store in session
    req.session.userId = user.id;
    req.session.tokens = tokens;
    req.session.userEmail = profile.email;

    res.redirect('/');
  } catch (err) {
    console.error('Auth error:', err.message);
    res.redirect('/?auth=error&message=' + encodeURIComponent(err.message));
  }
});

// Auth status
app.get('/api/auth/status', (req, res) => {
  res.json({
    authenticated: !!req.session.userId,
    userId: req.session.userId || null,
    email: req.session.userEmail || null,
  });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  const userId = req.session.userId;
  if (userId) {
    supabase.from('users').update({ online: false }).eq('id', userId).then(() => { });
  }
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// ══════════════════════════════════════
// USER API
// ══════════════════════════════════════

// Current user
app.get('/api/me', requireAuth, async (req, res) => {
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', req.session.userId)
    .single();

  if (error) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// Update profile
app.patch('/api/me', requireAuth, async (req, res) => {
  const allowed = ['name', 'university', 'major'];
  const updates = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', req.session.userId)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// All users (leaderboard)
app.get('/api/users', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, initials, color, avatar_url, streak, duels_won, concepts_mastered, sessions_completed, scanned_emails, online')
    .order('duels_won', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ══════════════════════════════════════
// KNOWLEDGE GRAPH API
// ══════════════════════════════════════

app.get('/api/graph/nodes', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('graph_nodes')
    .select('*')
    .eq('user_id', req.session.userId)
    .order('created_at');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/graph/nodes', requireAuth, async (req, res) => {
  const { label, subject, strength, definition } = req.body;
  const { data, error } = await supabase
    .from('graph_nodes')
    .insert({ user_id: req.session.userId, label, subject, strength: strength || 0.5, definition: definition || '' })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Increment concepts_mastered
  await supabase.rpc('increment_field', { row_id: req.session.userId, field_name: 'concepts_mastered', amount: 1 }).catch(() => {
    supabase.from('users').select('concepts_mastered').eq('id', req.session.userId).single().then(({ data: u }) => {
      if (u) supabase.from('users').update({ concepts_mastered: (u.concepts_mastered || 0) + 1 }).eq('id', req.session.userId).then(() => { });
    });
  });

  res.json(data);
});

app.patch('/api/graph/nodes/:id', requireAuth, async (req, res) => {
  const { strength, last_reviewed } = req.body;
  const updates = {};
  if (strength !== undefined) updates.strength = Math.min(1.0, Math.max(0, strength));
  if (last_reviewed !== undefined) updates.last_reviewed = last_reviewed;

  const { data, error } = await supabase
    .from('graph_nodes')
    .update(updates)
    .eq('id', req.params.id)
    .eq('user_id', req.session.userId)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/api/graph/edges', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('graph_edges')
    .select('*')
    .eq('user_id', req.session.userId);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/graph/edges', requireAuth, async (req, res) => {
  const { source_node_id, target_node_id, label } = req.body;
  const { data, error } = await supabase
    .from('graph_edges')
    .insert({ user_id: req.session.userId, source_node_id, target_node_id, label: label || 'related to' })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ══════════════════════════════════════
// QUIZ GENERATION API
// Mines notes + graph for context-based questions
// ══════════════════════════════════════

app.post('/api/quiz/generate', requireAuth, async (req, res) => {
  const { nodeId } = req.body;
  if (!nodeId) return res.status(400).json({ error: 'nodeId required' });

  // Fetch the node itself
  const { data: node } = await supabase
    .from('graph_nodes')
    .select('*')
    .eq('id', nodeId)
    .eq('user_id', req.session.userId)
    .single();

  if (!node) return res.status(404).json({ error: 'Node not found' });

  // Fetch all user notes
  const { data: notes } = await supabase
    .from('notes')
    .select('title, blocks')
    .eq('user_id', req.session.userId);

  // Fetch related graph nodes (edges)
  const { data: edges } = await supabase
    .from('graph_edges')
    .select('label, source_node_id, target_node_id')
    .eq('user_id', req.session.userId)
    .or(`source_node_id.eq.${nodeId},target_node_id.eq.${nodeId}`);

  const { data: allNodes } = await supabase
    .from('graph_nodes')
    .select('id, label')
    .eq('user_id', req.session.userId);

  // ── Extract relevant sentences from notes ──
  const label = node.label.toLowerCase();
  const subject = (node.subject || '').toLowerCase();
  const relevantSentences = [];

  for (const note of (notes || [])) {
    const blocks = note.blocks || [];
    for (const block of blocks) {
      const text = (block.content || '').trim();
      if (!text || text.length < 15) continue;
      const textLower = text.toLowerCase();
      // Match by concept label OR subject keyword
      if (textLower.includes(label) || (subject && textLower.includes(subject))) {
        // Split into sentences
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        for (const s of sentences) {
          const sl = s.toLowerCase();
          if ((sl.includes(label) || (subject && sl.includes(subject))) && s.trim().length > 20) {
            relevantSentences.push({ sentence: s.trim(), noteTitle: note.title || 'Untitled' });
          }
        }
      }
    }
  }

  // ── Build questions ──
  const questions = [];

  // Q1: Definition question (always present)
  if (node.definition && node.definition.length > 10) {
    questions.push({
      type: 'definition',
      question: `What is ${node.label}?`,
      answer: node.definition,
      source: 'Knowledge Graph',
    });
  } else {
    questions.push({
      type: 'definition',
      question: `Describe the concept of ${node.label} in your own words.`,
      answer: node.definition || `${node.label} is a key concept in ${node.subject || 'this subject'}.`,
      source: 'Knowledge Graph',
    });
  }

  // Q2: Fill-in-the-blank from definition
  if (node.definition && node.definition.length > 20) {
    const words = node.definition.split(' ');
    const labelWords = node.label.split(' ');
    // Replace concept name occurrences with ___
    const masked = node.definition.replace(new RegExp(node.label, 'gi'), '___');
    if (masked !== node.definition) {
      questions.push({
        type: 'fill_blank',
        question: `Fill in the blank: "${masked}"`,
        answer: node.label,
        source: 'Knowledge Graph',
      });
    } else if (words.length > 6) {
      // Find a meaningful word to blank out (skip short/common words)
      const stop = new Set(['the', 'a', 'an', 'is', 'in', 'for', 'of', 'on', 'to', 'and', 'or', 'with', 'from', 'that', 'this', 'are', 'was', 'as', 'it', 'by', 'at', 'be']);
      const blanked = words.find((w, i) => i > 2 && w.length > 4 && !stop.has(w.toLowerCase()));
      if (blanked) {
        questions.push({
          type: 'fill_blank',
          question: `Fill in the blank: "${node.definition.replace(blanked, '___')}"`,
          answer: blanked,
          source: 'Knowledge Graph',
        });
      }
    }
  }

  // Q3-5: Context questions from notes
  const usedSentences = new Set();
  for (const { sentence, noteTitle } of relevantSentences.slice(0, 4)) {
    if (usedSentences.has(sentence) || questions.length >= 5) break;
    usedSentences.add(sentence);

    const sl = sentence.toLowerCase();
    // If sentence IS the definition, skip it
    if (sentence.toLowerCase() === (node.definition || '').toLowerCase()) continue;

    // Generate a contextual question
    let q;
    if (sl.includes(' is ') || sl.includes(' are ') || sl.includes(' means ')) {
      q = `According to your notes ("${noteTitle}"), complete this: ${sentence.replace(new RegExp(node.label, 'gi'), '___')}`;
    } else if (sl.includes(' because ') || sl.includes(' therefore ') || sl.includes(' so ')) {
      q = `Your note "${noteTitle}" says: "${sentence.replace(new RegExp(node.label, 'gi'), '[concept]')}". Which concept is being described?`;
    } else {
      q = `What does your note "${noteTitle}" say about this topic?`;
    }

    questions.push({
      type: 'notes_context',
      question: q,
      answer: sentence,
      source: `Note: ${noteTitle}`,
    });
  }

  // Q6: Relationship question from graph edges (if any)
  if (edges && edges.length > 0 && allNodes) {
    const edge = edges[0];
    const relatedId = edge.source_node_id === nodeId ? edge.target_node_id : edge.source_node_id;
    const relatedNode = allNodes.find(n => n.id === relatedId);
    if (relatedNode) {
      questions.push({
        type: 'relationship',
        question: `How is "${node.label}" related to "${relatedNode.label}"?`,
        answer: `They are connected by: "${edge.label}". ${node.label} ${edge.label} ${relatedNode.label}.`,
        source: 'Knowledge Graph connections',
      });
    }
  }

  // Shuffle questions (except always keep definition first)
  const [first, ...rest] = questions;
  const shuffled = rest.sort(() => Math.random() - 0.5);

  res.json({
    node: { id: node.id, label: node.label, subject: node.subject },
    questions: [first, ...shuffled].slice(0, 5),
    noteSentencesFound: relevantSentences.length,
  });
});


app.get('/api/subject-colors', async (req, res) => {
  const { data, error } = await supabase.from('subject_colors').select('*');
  if (error) return res.status(500).json({ error: error.message });

  const map = {};
  (data || []).forEach(row => {
    map[row.subject] = { bg: row.bg, color: row.color, node: row.node_color };
  });
  res.json(map);
});

// ══════════════════════════════════════
// STUDY SESSIONS API
// ══════════════════════════════════════

app.get('/api/sessions', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('study_sessions')
    .select('*')
    .eq('user_id', req.session.userId)
    .order('session_date');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/sessions', requireAuth, async (req, res) => {
  const { title, topic, concepts, session_date, duration, type, duel_id } = req.body;
  const { data, error } = await supabase
    .from('study_sessions')
    .insert({
      user_id: req.session.userId,
      title, topic,
      concepts: concepts || [],
      session_date,
      duration: duration || 60,
      type: type || 'study',
      duel_id,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ══════════════════════════════════════
// DUELS API
// ══════════════════════════════════════

app.get('/api/duels', requireAuth, async (req, res) => {
  const userId = req.session.userId;
  const { data, error } = await supabase
    .from('duels')
    .select('*')
    .or(`user_a.eq.${userId},user_b.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/duels', requireAuth, async (req, res) => {
  const { user_b, topic, deadline, stake_description } = req.body;
  const { data, error } = await supabase
    .from('duels')
    .insert({
      user_a: req.session.userId,
      user_b,
      topic,
      deadline,
      stake_description: stake_description || '',
      status: 'active',
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ══════════════════════════════════════
// ACTIVITY FEED API
// ══════════════════════════════════════

app.get('/api/activity', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('activity_feed')
    .select('*')
    .eq('user_id', req.session.userId)
    .order('created_at', { ascending: false })
    .limit(15);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ══════════════════════════════════════
// EMAILS API
// ══════════════════════════════════════

app.get('/api/emails', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('emails')
    .select('*')
    .eq('user_id', req.session.userId)
    .order('email_date', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/api/emails/:emailId/extraction', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('extraction_results')
    .select('*')
    .eq('email_id', req.params.emailId)
    .eq('user_id', req.session.userId)
    .single();

  if (error) return res.status(404).json({ error: 'No extraction found' });
  res.json(data);
});

// ── Gmail Sync ──
app.post('/api/emails/sync', requireAuth, async (req, res) => {
  const auth = getAuthClient(req);
  if (!auth) return res.status(401).json({ error: 'Gmail not connected. Please reconnect via Google OAuth.' });

  try {
    const gmail = google.gmail({ version: 'v1', auth });

    // Fetch up to 20 recent messages
    const listRes = await gmail.users.messages.list({
      userId: 'me',
      maxResults: 20,
      q: 'in:inbox',
    });

    const messages = listRes.data.messages || [];
    if (!messages.length) return res.json({ synced: 0 });

    let synced = 0;
    for (const { id } of messages) {
      // Skip if already in DB (deduplicate by gmail_id)
      const { data: existing } = await supabase
        .from('emails')
        .select('id')
        .eq('user_id', req.session.userId)
        .eq('gmail_id', id)
        .maybeSingle();
      if (existing) continue;

      const msgRes = await gmail.users.messages.get({
        userId: 'me',
        id,
        format: 'metadata',
        metadataHeaders: ['From', 'Subject', 'Date'],
      });

      const msg = msgRes.data;
      const headers = msg.payload?.headers || [];
      const getH = name => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      const from = getH('From');
      const subject = getH('Subject') || '(No subject)';
      const dateStr = getH('Date');

      // Parse sender name and email
      const fromMatch = from.match(/^(.*?)<(.+?)>/);
      const senderName = fromMatch ? fromMatch[1].trim().replace(/"/g, '') : from;
      const senderEmail = fromMatch ? fromMatch[2] : from;

      // Check for attachments
      const parts = msg.payload?.parts || [];
      const attachment = parts.find(p => p.filename && p.filename.length > 0);

      // Extract keywords from subject
      const stopWords = new Set(['the', 'a', 'an', 'is', 'in', 'for', 'of', 'on', 'to', 'and', 'or', 'with', 'from', 'your', 'this']);
      const keywords = subject.toLowerCase().split(/[\s,;:!?]+/).filter(w => w.length > 3 && !stopWords.has(w)).slice(0, 6);

      const emailDate = dateStr ? new Date(dateStr).toISOString() : new Date().toISOString();

      const { error: insertErr } = await supabase.from('emails').insert({
        gmail_id: id,
        user_id: req.session.userId,
        sender_name: senderName || 'Unknown',
        sender_email: senderEmail || '',
        subject,
        snippet: msg.snippet || '',
        email_date: emailDate,
        keywords,
        attachment_name: attachment?.filename || null,
        attachment_type: attachment?.mimeType?.split('/')[0] || null,
        attachment_size: attachment?.body?.size ? `${Math.round(attachment.body.size / 1024)}KB` : null,
        scanned: false,
      });

      if (!insertErr) synced++;
    }

    // Update user's scanned_emails count
    if (synced > 0) {
      const { data: user } = await supabase.from('users').select('scanned_emails').eq('id', req.session.userId).single();
      await supabase.from('users').update({ scanned_emails: (user?.scanned_emails || 0) + synced }).eq('id', req.session.userId);
    }

    res.json({ synced, total: messages.length });
  } catch (err) {
    console.error('Gmail sync error:', err.message);
    // Token expired or insufficient scope
    if (err.code === 401 || err.message?.includes('invalid_grant') || err.message?.includes('insufficientPermissions')) {
      return res.status(401).json({ error: 'Gmail access expired. Please reconnect.' });
    }
    res.status(500).json({ error: err.message });
  }
});


// ══════════════════════════════════════
// GOOGLE CALENDAR API (existing)
// ══════════════════════════════════════

function requireCalendarAuth(req, res, next) {
  if (!req.session.tokens) {
    return res.status(401).json({ error: 'Calendar not connected' });
  }
  next();
}

app.get('/api/calendar/events', requireAuth, requireCalendarAuth, async (req, res) => {
  try {
    const auth = getAuthClient(req);
    const calendar = google.calendar({ version: 'v3', auth });
    const daysAhead = parseInt(req.query.days) || 14;
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

    const response = await calendar.events.list({
      calendarId: 'primary', timeMin, timeMax,
      maxResults: 50, singleEvents: true, orderBy: 'startTime',
    });

    const events = (response.data.items || []).map(event => ({
      id: event.id,
      title: event.summary || '(No title)',
      description: event.description || '',
      start: event.start.dateTime || event.start.date,
      end: event.end.dateTime || event.end.date,
      allDay: !event.start.dateTime,
      htmlLink: event.htmlLink,
      isStrello: (event.summary || '').includes('Strello'),
    }));

    res.json({ success: true, count: events.length, events });
  } catch (err) {
    console.error('Calendar fetch error:', err.message);
    if (err.code === 401) {
      return res.status(401).json({ error: 'Session expired' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/calendar/schedule', requireAuth, requireCalendarAuth, async (req, res) => {
  try {
    const auth = getAuthClient(req);
    const calendar = google.calendar({ version: 'v3', auth });
    const { topic, subject, deadline, sessionDuration, preferredTime, concepts } = req.body;

    if (!topic || !deadline) {
      return res.status(400).json({ error: 'Missing topic or deadline' });
    }

    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysUntil = Math.ceil((deadlineDate - now) / (24 * 60 * 60 * 1000));
    if (daysUntil <= 0) return res.status(400).json({ error: 'Deadline must be in the future' });

    const numSessions = Math.max(2, Math.min(Math.floor(daysUntil / 2), 7));
    const allConcepts = concepts || [];
    const conceptsPerSession = Math.ceil(allConcepts.length / numSessions) || 0;
    const duration = parseInt(sessionDuration) || 60;

    const getHour = (pref) => pref === 'morning' ? 8 + Math.floor(Math.random() * 2) : pref === 'evening' ? 17 + Math.floor(Math.random() * 2) : Math.random() > 0.5 ? 8 : 17;

    const createdEvents = [];
    for (let i = 0; i < numSessions; i++) {
      const dayOffset = Math.round((i + 1) * daysUntil / (numSessions + 1));
      const sessionDate = new Date(now);
      sessionDate.setDate(sessionDate.getDate() + dayOffset);
      sessionDate.setHours(getHour(preferredTime), 0, 0, 0);
      const sessionEnd = new Date(sessionDate.getTime() + duration * 60 * 1000);
      const sessionConcepts = allConcepts.slice(i * conceptsPerSession, (i + 1) * conceptsPerSession);

      let desc = subject ? `Subject: ${subject}\n` : '';
      if (sessionConcepts.length) desc += `\nConcepts:\n${sessionConcepts.map(c => `• ${c}`).join('\n')}`;
      desc += '\n\n— Created by Strello';

      const response = await calendar.events.insert({
        calendarId: 'primary',
        resource: {
          summary: `Strello: ${topic} — Session ${i + 1}`,
          description: desc,
          start: { dateTime: sessionDate.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
          end: { dateTime: sessionEnd.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
          colorId: '1',
        },
      });

      createdEvents.push({
        id: response.data.id,
        title: response.data.summary,
        start: response.data.start.dateTime,
        end: response.data.end.dateTime,
        htmlLink: response.data.htmlLink,
      });

      // Also save in DB
      await supabase.from('study_sessions').insert({
        user_id: req.session.userId,
        title: `Strello: ${topic} — Session ${i + 1}`,
        topic,
        concepts: sessionConcepts,
        session_date: sessionDate.toISOString(),
        duration,
        type: 'study',
        google_event_id: response.data.id,
      });
    }

    res.json({ success: true, sessions_created: createdEvents.length, events: createdEvents });
  } catch (err) {
    console.error('Schedule error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ══════════════════════════════════════
// NOTES API
// ══════════════════════════════════════

app.get('/api/notes', requireAuth, requireDB, async (req, res) => {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', req.session.userId)
    .order('pinned', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/notes', requireAuth, requireDB, async (req, res) => {
  const { title, emoji, blocks, cover_color, pinned } = req.body;
  const { data, error } = await supabase
    .from('notes')
    .insert({
      user_id: req.session.userId,
      title: title || 'Untitled',
      emoji: emoji || '📝',
      blocks: blocks || [],
      cover_color: cover_color || '#7F56D9',
      pinned: pinned || false,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/api/notes/:id', requireAuth, requireDB, async (req, res) => {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('id', req.params.id)
    .eq('user_id', req.session.userId)
    .single();

  if (error) return res.status(404).json({ error: 'Note not found' });
  res.json(data);
});

app.patch('/api/notes/:id', requireAuth, requireDB, async (req, res) => {
  const allowed = ['title', 'emoji', 'blocks', 'cover_color', 'pinned'];
  const updates = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('notes')
    .update(updates)
    .eq('id', req.params.id)
    .eq('user_id', req.session.userId)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/notes/:id', requireAuth, requireDB, async (req, res) => {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.session.userId);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Serve app.html for authenticated SPA routes ──
app.get('/app', (req, res) => {
  if (!req.session.userId) return res.redirect('/');
  res.sendFile(path.join(__dirname, 'app.html'));
});

// Catch-all: serve landing or app based on auth
app.get('/{*path}', (req, res) => {
  if (req.session.userId) {
    res.sendFile(path.join(__dirname, 'app.html'));
  } else {
    res.sendFile(path.join(__dirname, 'landing.html'));
  }
});

// ── Start ──
app.listen(PORT, () => {
  console.log('');
  console.log('  ┌──────────────────────────────────────────┐');
  console.log('  │                                          │');
  console.log('  │   Strello Server Running             │');
  console.log(`  │   http://localhost:${PORT}                  │`);
  console.log('  │                                          │');
  console.log(`  │   Supabase: ${process.env.SUPABASE_URL ? '✅ Connected' : '⚠️  Not configured'}          │`);
  console.log(`  │   Google:   ${process.env.GOOGLE_CLIENT_ID && !process.env.GOOGLE_CLIENT_ID.includes('PASTE') ? '✅ Configured' : '⚠️  Not configured'}          │`);
  console.log('  │                                          │');
  console.log('  └──────────────────────────────────────────┘');
  console.log('');
});
