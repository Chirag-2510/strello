-- ═══════════════════════════════════════════
-- Strello — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════

-- ── Users ──
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  google_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  initials TEXT NOT NULL DEFAULT 'U',
  color TEXT NOT NULL DEFAULT '#7F56D9',
  university TEXT DEFAULT '',
  major TEXT DEFAULT '',
  streak INTEGER DEFAULT 0,
  duels_won INTEGER DEFAULT 0,
  concepts_mastered INTEGER DEFAULT 0,
  sessions_completed INTEGER DEFAULT 0,
  scanned_emails INTEGER DEFAULT 0,
  online BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Knowledge Graph Nodes ──
CREATE TABLE IF NOT EXISTS graph_nodes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  subject TEXT NOT NULL,
  strength REAL DEFAULT 0.5,
  definition TEXT DEFAULT '',
  last_reviewed TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Knowledge Graph Edges ──
CREATE TABLE IF NOT EXISTS graph_edges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  source_node_id UUID REFERENCES graph_nodes(id) ON DELETE CASCADE,
  target_node_id UUID REFERENCES graph_nodes(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'related to',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Study Sessions ──
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  concepts TEXT[] DEFAULT '{}',
  session_date TIMESTAMPTZ NOT NULL,
  duration INTEGER DEFAULT 60,
  completed BOOLEAN DEFAULT FALSE,
  type TEXT DEFAULT 'study',
  duel_id UUID,
  google_event_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Duels ──
CREATE TABLE IF NOT EXISTS duels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_a UUID REFERENCES users(id) ON DELETE CASCADE,
  user_b UUID REFERENCES users(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  deadline TIMESTAMPTZ NOT NULL,
  stake_description TEXT DEFAULT '',
  status TEXT DEFAULT 'active',
  progress_a INTEGER DEFAULT 0,
  progress_b INTEGER DEFAULT 0,
  winner UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Activity Feed ──
CREATE TABLE IF NOT EXISTS activity_feed (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  icon TEXT DEFAULT 'circle',
  text TEXT NOT NULL,
  time_label TEXT NOT NULL,
  type TEXT DEFAULT 'general',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Emails ──
CREATE TABLE IF NOT EXISTS emails (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  gmail_id TEXT,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  snippet TEXT DEFAULT '',
  email_date TIMESTAMPTZ DEFAULT NOW(),
  keywords TEXT[] DEFAULT '{}',
  attachment_name TEXT,
  attachment_type TEXT,
  attachment_size TEXT,
  scanned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Extraction Results ──
CREATE TABLE IF NOT EXISTS extraction_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email_id UUID REFERENCES emails(id) ON DELETE CASCADE UNIQUE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject_tag TEXT NOT NULL,
  concepts TEXT[] DEFAULT '{}',
  definitions JSONB DEFAULT '{}',
  quiz_questions JSONB DEFAULT '[]',
  summary TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Subject Colors (reference/config) ──
CREATE TABLE IF NOT EXISTS subject_colors (
  subject TEXT PRIMARY KEY,
  bg TEXT NOT NULL,
  color TEXT NOT NULL,
  node_color TEXT NOT NULL
);

INSERT INTO subject_colors (subject, bg, color, node_color) VALUES
  ('Machine Learning', '#F4F3FF', '#6941C6', '#7F56D9'),
  ('Organic Chemistry', '#FFFAEB', '#B54708', '#F79009'),
  ('Linear Algebra', '#F0FDF9', '#107569', '#15B79E'),
  ('World History', '#FDF2FA', '#C11574', '#EE46BC')
ON CONFLICT (subject) DO NOTHING;

-- ── Notes ──
CREATE TABLE IF NOT EXISTS notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT DEFAULT 'Untitled',
  emoji TEXT DEFAULT '📝',
  blocks JSONB DEFAULT '[]',
  cover_color TEXT DEFAULT '#7F56D9',
  pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS idx_graph_nodes_user ON graph_nodes(user_id);
CREATE INDEX IF NOT EXISTS idx_graph_edges_user ON graph_edges(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_duels_users ON duels(user_a, user_b);
CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_feed(user_id);
CREATE INDEX IF NOT EXISTS idx_emails_user ON emails(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id);
