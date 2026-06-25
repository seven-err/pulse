-- Pulse production schema for Supabase Postgres
-- Run via: supabase db push (after supabase init)

CREATE TABLE IF NOT EXISTS schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  access_code TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  nickname TEXT NOT NULL,
  grade TEXT NOT NULL,
  avatar_color TEXT NOT NULL,
  initials TEXT NOT NULL,
  hide_from_search BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  nickname TEXT,
  display_name TEXT,
  default_anonymous BOOLEAN NOT NULL DEFAULT true,
  allow_replies BOOLEAN NOT NULL DEFAULT true,
  hide_from_search BOOLEAN NOT NULL DEFAULT false,
  is_moderator BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS songs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT NOT NULL,
  duration TEXT NOT NULL,
  cover_color TEXT NOT NULL DEFAULT '#fda4af',
  spotify_id TEXT,
  preview_url TEXT
);

CREATE TABLE IF NOT EXISTS letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  sender_session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  recipient_student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  song_id UUID NOT NULL REFERENCES songs(id),
  message TEXT NOT NULL CHECK (char_length(message) <= 500),
  font_style TEXT NOT NULL CHECK (font_style IN ('classic', 'handwritten', 'elegant', 'typewriter')),
  identity_type TEXT NOT NULL CHECK (identity_type IN ('anonymous', 'named', 'nickname')),
  sender_display TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'read', 'hidden', 'blocked')),
  is_public BOOLEAN NOT NULL DEFAULT false,
  is_read BOOLEAN NOT NULL DEFAULT false,
  heart_count INT NOT NULL DEFAULT 0,
  smile_count INT NOT NULL DEFAULT 0,
  moderation_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS letter_saves (
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  letter_id UUID NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, letter_id)
);

CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  letter_id UUID NOT NULL REFERENCES letters(id) ON DELETE CASCADE,
  reporter_session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  blocked_session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  blocked_student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_students_school ON students(school_id);
CREATE INDEX IF NOT EXISTS idx_letters_recipient ON letters(recipient_student_id, status);
CREATE INDEX IF NOT EXISTS idx_letters_public ON letters(school_id, is_public, status);

ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;

-- Session-scoped access: use custom JWT claim `session_id` + `school_id` in Edge Functions.
-- Direct client RLS policies should be added after Supabase Auth strategy is chosen.
