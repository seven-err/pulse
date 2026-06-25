-- Pulse local dev schema (mirrors supabase/migrations for easy migration)

CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  access_code TEXT NOT NULL UNIQUE,
  moderator_access_code TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  token TEXT NOT NULL UNIQUE,
  student_id TEXT,
  department_id TEXT REFERENCES departments(id),
  nickname TEXT,
  display_name TEXT,
  default_anonymous INTEGER NOT NULL DEFAULT 1,
  allow_replies INTEGER NOT NULL DEFAULT 1,
  hide_from_search INTEGER NOT NULL DEFAULT 0,
  is_moderator INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  name TEXT NOT NULL,
  nickname TEXT NOT NULL,
  grade TEXT NOT NULL,
  avatar_color TEXT NOT NULL,
  initials TEXT NOT NULL,
  hide_from_search INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT NOT NULL,
  duration TEXT NOT NULL,
  cover_color TEXT NOT NULL,
  spotify_id TEXT,
  preview_url TEXT
);

CREATE TABLE IF NOT EXISTS letters (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  sender_session_id TEXT REFERENCES sessions(id),
  recipient_student_id TEXT REFERENCES students(id),
  recipient_department_id TEXT REFERENCES departments(id),
  recipient_hint TEXT,
  song_id TEXT NOT NULL REFERENCES songs(id),
  message TEXT NOT NULL,
  font_style TEXT NOT NULL CHECK (font_style IN ('classic', 'handwritten', 'elegant', 'typewriter')),
  identity_type TEXT NOT NULL DEFAULT 'anonymous' CHECK (identity_type IN ('anonymous', 'named', 'nickname')),
  sender_display TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'read', 'hidden', 'blocked')),
  is_public INTEGER NOT NULL DEFAULT 0,
  is_read INTEGER NOT NULL DEFAULT 0,
  heart_count INTEGER NOT NULL DEFAULT 0,
  smile_count INTEGER NOT NULL DEFAULT 0,
  moderation_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS letter_saves (
  session_id TEXT NOT NULL REFERENCES sessions(id),
  letter_id TEXT NOT NULL REFERENCES letters(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (session_id, letter_id)
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  letter_id TEXT NOT NULL REFERENCES letters(id),
  reporter_session_id TEXT NOT NULL REFERENCES sessions(id),
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS blocks (
  id TEXT PRIMARY KEY,
  blocker_session_id TEXT NOT NULL REFERENCES sessions(id),
  blocked_session_id TEXT REFERENCES sessions(id),
  blocked_student_id TEXT REFERENCES students(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_departments_school ON departments(school_id);
CREATE INDEX IF NOT EXISTS idx_students_school ON students(school_id);
CREATE INDEX IF NOT EXISTS idx_letters_department ON letters(recipient_department_id, status);
CREATE INDEX IF NOT EXISTS idx_letters_sender ON letters(sender_session_id);
CREATE INDEX IF NOT EXISTS idx_letters_public ON letters(school_id, is_public, status);
