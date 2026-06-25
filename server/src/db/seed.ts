import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

const SCHOOL_ID = "school-crmc";
const DEMO_SESSION_ID = "session-demo-sender";
const SCHOOL_NAME = "Cebu Roosevelt Memorial Colleges (CRMC)";

/** Local dev codes come from .env — never commit production values. */
export function resolveDevSchoolCodes(): { accessCode: string; modCode: string } {
  const accessCode = process.env.PULSE_DEV_SCHOOL_ACCESS_CODE?.trim().toUpperCase();
  const modCode = process.env.PULSE_DEV_MODERATOR_ACCESS_CODE?.trim().toUpperCase();
  if (accessCode && modCode) return { accessCode, modCode };

  const generated = {
    accessCode: `DEV-${randomUUID().slice(0, 8).toUpperCase()}`,
    modCode: `MOD-${randomUUID().slice(0, 8).toUpperCase()}`,
  };
  console.warn(
    "Pulse local dev: set PULSE_DEV_SCHOOL_ACCESS_CODE and PULSE_DEV_MODERATOR_ACCESS_CODE in .env.",
    `Using ephemeral codes — school: ${generated.accessCode}, moderator: ${generated.modCode}`
  );
  return generated;
}

const DEPARTMENTS = [
  { id: "dept-crmc-cte", name: "College of Teacher Education", sortOrder: 1 },
  { id: "dept-crmc-ncjcbe", name: "Nadia Catarata Jurani College of Business Education", sortOrder: 2 },
  { id: "dept-crmc-psychology", name: "Psychology Department", sortOrder: 3 },
  { id: "dept-crmc-ccs", name: "College of Computer Science", sortOrder: 4 },
  { id: "dept-crmc-ccje", name: "College of Criminal Justice Education", sortOrder: 5 },
  { id: "dept-crmc-shs", name: "High School", sortOrder: 6 },
  { id: "dept-crmc-unknown", name: "Unknown", sortOrder: 99 },
];

const SONGS = [
  { id: "1", title: "Love Story", artist: "Taylor Swift", album: "Fearless", duration: "3:55", coverColor: "#fda4af", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8b/4c/b3/8b4cb3a5-b1d1-c82c-e6ab-48cc3969d4ff/mzaf_858711921713575608.plus.aac.p.m4a" },
  { id: "2", title: "Yellow", artist: "Coldplay", album: "Parachutes", duration: "4:29", coverColor: "#fde68a", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/66/f3/1a/66f31a76-a6ed-cb4c-f353-23310a7ae9a8/mzaf_10593596652344378873.plus.aac.p.m4a" },
  { id: "3", title: "Enchanted", artist: "Taylor Swift", album: "Speak Now", duration: "5:52", coverColor: "#c4b5fd", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ff/f2/da/fff2daa7-e089-c08b-9b34-d2ba8d8ee37c/mzaf_13585740172543756019.plus.aac.p.m4a" },
  { id: "4", title: "Bloom", artist: "The Paper Kites", album: "Woodland", duration: "2:37", coverColor: "#6ee7b7", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d9/11/40/d91140a8-e2e6-6da3-7c09-e3c120dca621/mzaf_764141249759358947.plus.aac.p.m4a" },
  { id: "5", title: "Space Song", artist: "Beach House", album: "Depression Cherry", duration: "5:02", coverColor: "#93c5fd", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/4b/1d/64/4b1d6431-295b-2683-d180-cf3cba4eb943/mzaf_10508096473229016789.plus.aac.p.m4a" },
  { id: "6", title: "Can't Help Falling in Love", artist: "Elvis Presley", album: "Blue Hawaii", duration: "3:01", coverColor: "#fca5a5", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/db/09/10/db0910a1-7b6c-13cc-dac8-285793a73762/mzaf_15845583078583707516.plus.aac.p.m4a" },
  { id: "7", title: "Ocean Eyes", artist: "Billie Eilish", album: "dont smile at me", duration: "3:22", coverColor: "#7dd3fc", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d6/59/2b/d6592b0b-1e7e-4743-b2e4-f2af038fd783/mzaf_7697277787797935735.plus.aac.p.m4a" },
  { id: "8", title: "A Thousand Years", artist: "Christina Perri", album: "The Twilight Saga", duration: "4:45", coverColor: "#d8b4fe", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8e/3a/e7/8e3ae749-5e13-a9ca-fef6-61d615bc3087/mzaf_5415208554281396500.plus.aac.p.m4a" },
  { id: "9", title: "Slow Dancing in a Burning Room", artist: "John Mayer", album: "Continuum", duration: "4:01", coverColor: "#fdba74", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/48/21/26/48212621-ac7c-52c9-843c-49539918e568/mzaf_8749467029565637608.plus.aac.p.m4a" },
  { id: "10", title: "Cornelia Street", artist: "Taylor Swift", album: "Lover", duration: "4:47", coverColor: "#f9a8d4", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6a/f9/32/6af93277-3dca-7a00-edd0-5386ce4dd123/mzaf_18277705604040396242.plus.aac.p.m4a" },
];

export function seedSongPreviewUrlsIfMissing(db: Database.Database) {
  const missing = db
    .prepare("SELECT id, title FROM songs WHERE preview_url IS NULL OR preview_url = ''")
    .all() as Array<{ id: string; title: string }>;
  if (missing.length === 0) return;

  const byTitle = new Map(SONGS.map((s) => [s.title, s.previewUrl]));
  const update = db.prepare("UPDATE songs SET preview_url = ? WHERE id = ?");
  for (const row of missing) {
    const previewUrl = byTitle.get(row.title);
    if (previewUrl) update.run(previewUrl, row.id);
  }
}

export function seedDatabase(db: Database.Database) {
  const { accessCode, modCode } = resolveDevSchoolCodes();
  const insertSchool = db.prepare(
    "INSERT INTO schools (id, name, access_code, moderator_access_code, is_active) VALUES (?, ?, ?, ?, ?)"
  );
  insertSchool.run(SCHOOL_ID, SCHOOL_NAME, accessCode, modCode, 1);
  insertSchool.run("school-pulse2024", "Pulse Academy", "PULSE2024", null, 0);
  insertSchool.run("school-shs", "Sunrise High School", "SHS001", null, 0);

  const insertDept = db.prepare(
    "INSERT INTO departments (id, school_id, name, sort_order) VALUES (?, ?, ?, ?)"
  );
  for (const d of DEPARTMENTS) {
    insertDept.run(d.id, SCHOOL_ID, d.name, d.sortOrder);
  }

  const insertSong = db.prepare(
    "INSERT INTO songs (id, title, artist, album, duration, cover_color, preview_url) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  for (const s of SONGS) {
    insertSong.run(s.id, s.title, s.artist, s.album, s.duration, s.coverColor, s.previewUrl);
  }

  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(
    `INSERT INTO sessions (id, school_id, token, is_moderator, expires_at)
     VALUES (?, ?, ?, 0, ?)`
  ).run(DEMO_SESSION_ID, SCHOOL_ID, randomUUID(), expiresAt);

  const insertLetter = db.prepare(
    `INSERT INTO letters (
      id, school_id, sender_session_id, recipient_department_id, song_id, message,
      font_style, identity_type, sender_display, status, is_read, heart_count, smile_count, is_public, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'anonymous', NULL, ?, ?, ?, ?, ?, datetime('now', ?))`
  );

  insertLetter.run(
    "wall-1", SCHOOL_ID, DEMO_SESSION_ID, "dept-crmc-shs", "10",
    "Whoever walks down Cornelia Street thinking of someone — I see you. You're not alone.",
    "handwritten", "sent", 1, 47, 12, 1, "-30 minutes"
  );
  insertLetter.run(
    "wall-2", SCHOOL_ID, DEMO_SESSION_ID, "dept-crmc-ncjcbe", "9",
    "This slow dancing thing is real. It's in the fire. It's in the music.",
    "classic", "sent", 1, 32, 8, 1, "-2 hours"
  );
}

export function seedUnknownDepartmentIfMissing(db: Database.Database) {
  const existing = db
    .prepare("SELECT id FROM departments WHERE id = ?")
    .get("dept-crmc-unknown") as { id: string } | undefined;
  if (existing) return;

  const school = db
    .prepare("SELECT id FROM schools WHERE id = ? AND is_active = 1")
    .get(SCHOOL_ID) as { id: string } | undefined;
  if (!school) return;

  db.prepare(
    "INSERT INTO departments (id, school_id, name, sort_order) VALUES (?, ?, ?, ?)"
  ).run("dept-crmc-unknown", school.id, "Unknown", 99);
}

export function seedDepartmentsIfEmpty(db: Database.Database) {
  const count = db.prepare("SELECT COUNT(*) as count FROM departments").get() as { count: number };
  if (count.count > 0) return;

  const school = db
    .prepare("SELECT id FROM schools WHERE id = ? AND is_active = 1")
    .get(SCHOOL_ID) as { id: string } | undefined;
  if (!school) return;

  const insertDept = db.prepare(
    "INSERT INTO departments (id, school_id, name, sort_order) VALUES (?, ?, ?, ?)"
  );
  for (const d of DEPARTMENTS) {
    insertDept.run(d.id, school.id, d.name, d.sortOrder);
  }
}

export function createSession(db: Database.Database, schoolId: string, isModerator = false) {
  const id = randomUUID();
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(
    `INSERT INTO sessions (id, school_id, token, is_moderator, expires_at) VALUES (?, ?, ?, ?, ?)`
  ).run(id, schoolId, token, isModerator ? 1 : 0, expiresAt);
  return { id, token, expiresAt };
}
