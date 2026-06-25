import type Database from "better-sqlite3";

function hasColumn(db: Database.Database, table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return cols.some((c) => c.name === column);
}

function isSenderSessionIdNotNull(db: Database.Database): boolean {
  const cols = db.prepare("PRAGMA table_info(letters)").all() as Array<{ name: string; notnull: number }>;
  const senderCol = cols.find((c) => c.name === "sender_session_id");
  return Boolean(senderCol?.notnull);
}

function migrateLettersNullableSender(db: Database.Database) {
  if (!isSenderSessionIdNotNull(db)) return;

  db.exec(`
    PRAGMA foreign_keys = OFF;
    BEGIN;
    CREATE TABLE letters_migrated (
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
    INSERT INTO letters_migrated (
      id, school_id, sender_session_id, recipient_student_id,
      recipient_department_id, recipient_hint,
      song_id, message, font_style, identity_type, sender_display,
      status, is_public, is_read, heart_count, smile_count, moderation_note, created_at
    )
    SELECT
      id, school_id, sender_session_id, recipient_student_id,
      recipient_department_id, recipient_hint,
      song_id, message, font_style,
      COALESCE(identity_type, 'anonymous'),
      sender_display,
      status, is_public, is_read, heart_count, smile_count, moderation_note, created_at
    FROM letters;
    DROP TABLE letters;
    ALTER TABLE letters_migrated RENAME TO letters;
    CREATE INDEX IF NOT EXISTS idx_letters_department ON letters(recipient_department_id, status);
    COMMIT;
    PRAGMA foreign_keys = ON;
  `);
}

export function runMigrations(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      school_id TEXT NOT NULL REFERENCES schools(id),
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_departments_school ON departments(school_id);
  `);

  if (!hasColumn(db, "sessions", "department_id")) {
    db.exec(`ALTER TABLE sessions ADD COLUMN department_id TEXT REFERENCES departments(id)`);
  }

  if (!hasColumn(db, "letters", "recipient_department_id")) {
    db.exec(`ALTER TABLE letters ADD COLUMN recipient_department_id TEXT REFERENCES departments(id)`);
  }

  if (!hasColumn(db, "letters", "recipient_hint")) {
    db.exec(`ALTER TABLE letters ADD COLUMN recipient_hint TEXT`);
  }

  db.exec(`CREATE INDEX IF NOT EXISTS idx_letters_department ON letters(recipient_department_id, status)`);

  migrateLettersNullableSender(db);
  clearDemoInbox(db);
}

function clearDemoInbox(db: Database.Database) {
  db.prepare("DELETE FROM reports WHERE letter_id IN ('inbox-1', 'inbox-2', 'inbox-3')").run();
  db.prepare(
    "DELETE FROM letters WHERE id IN ('inbox-1', 'inbox-2', 'inbox-3') OR id IN ('40000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000003')"
  ).run();
  db.prepare("UPDATE sessions SET department_id = NULL WHERE id = 'session-demo-sender'").run();
}
