import { Hono } from "hono";
import { db } from "../db/index.js";
import type { AppVariables } from "../lib/auth.js";
import { formatRelativeTime } from "../lib/auth.js";

export const adminRouter = new Hono<{ Variables: AppVariables }>();

adminRouter.get("/school-code", (c) => {
  const session = c.get("session");
  const school = db
    .prepare("SELECT access_code, name FROM schools WHERE id = ?")
    .get(session.school_id) as { access_code: string; name: string } | undefined;

  if (!school) return c.json({ error: "School not found." }, 404);

  return c.json({
    accessCode: school.access_code,
    schoolName: school.name,
  });
});

adminRouter.get("/stats", (c) => {
  const session = c.get("session");

  const pendingFlags = db
    .prepare("SELECT COUNT(*) as count FROM letters WHERE school_id = ? AND status = 'pending'")
    .get(session.school_id) as { count: number };

  const reported = db
    .prepare(
      `SELECT COUNT(*) as count FROM reports r
       JOIN letters l ON l.id = r.letter_id
       WHERE l.school_id = ? AND r.status = 'pending'`
    )
    .get(session.school_id) as { count: number };

  const activeToday = db
    .prepare(
      `SELECT COUNT(DISTINCT sender_session_id) as count FROM letters
       WHERE school_id = ? AND date(created_at) = date('now')`
    )
    .get(session.school_id) as { count: number };

  const wallPosts = db
    .prepare("SELECT COUNT(*) as count FROM letters WHERE school_id = ? AND is_public = 1")
    .get(session.school_id) as { count: number };

  const lettersSentToday = db
    .prepare("SELECT COUNT(*) as count FROM letters WHERE school_id = ? AND date(created_at) = date('now')")
    .get(session.school_id) as { count: number };

  const trending = db
    .prepare(
      `SELECT s.* FROM songs s
       JOIN letters l ON l.song_id = s.id
       WHERE l.school_id = ?
       GROUP BY s.id
       ORDER BY COUNT(*) DESC
       LIMIT 1`
    )
    .get(session.school_id) as
    | { id: string; title: string; artist: string; cover_color: string }
    | undefined;

  const anonymousPulses = db
    .prepare(
      `SELECT COUNT(*) as count FROM letters
       WHERE school_id = ? AND identity_type = 'anonymous' AND date(created_at) = date('now')`
    )
    .get(session.school_id) as { count: number };

  return c.json({
    pendingFlags: pendingFlags.count,
    reportedLetters: reported.count,
    activeUsersToday: activeToday.count,
    publicWallPosts: wallPosts.count,
    lettersSentToday: lettersSentToday.count,
    trendingSong: trending
      ? { id: trending.id, title: trending.title, artist: trending.artist, coverColor: trending.cover_color }
      : null,
    anonymousPulses: anonymousPulses.count,
  });
});

adminRouter.get("/queue", (c) => {
  const session = c.get("session");
  const rows = db
    .prepare(
      `SELECT l.id, l.message, l.status, l.created_at, l.moderation_note,
              s.title as song_title, COALESCE(d.name, st.name) as recipient_name
       FROM letters l
       JOIN songs s ON s.id = l.song_id
       LEFT JOIN departments d ON d.id = l.recipient_department_id
       LEFT JOIN students st ON st.id = l.recipient_student_id
       WHERE l.school_id = ? AND l.status IN ('pending', 'blocked')
       ORDER BY l.created_at DESC`
    )
    .all(session.school_id);

  return c.json({ items: rows });
});

adminRouter.get("/reports", (c) => {
  const session = c.get("session");
  const status = c.req.query("status");

  let sql = `SELECT r.*, l.message as content_preview FROM reports r
    JOIN letters l ON l.id = r.letter_id
    WHERE l.school_id = ?`;
  const params: unknown[] = [session.school_id];

  if (status && status !== "all") {
    sql += " AND r.status = ?";
    params.push(status);
  }
  sql += " ORDER BY r.created_at DESC";

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  const reports = rows.map((r) => ({
    id: r.id,
    reason: r.reason,
    contentPreview: `"${String(r.content_preview).slice(0, 80)}..."`,
    date: formatRelativeTime(r.created_at as string),
    status: r.status,
  }));

  return c.json({ reports });
});

adminRouter.patch("/letters/:id", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ action: "approve" | "hide" | "delete" | "warn" }>();

  const letter = db
    .prepare("SELECT id FROM letters WHERE id = ? AND school_id = ?")
    .get(id, session.school_id);
  if (!letter) return c.json({ error: "Letter not found." }, 404);

  switch (body.action) {
    case "approve":
      db.prepare("UPDATE letters SET status = 'sent', moderation_note = NULL WHERE id = ?").run(id);
      break;
    case "hide":
      db.prepare("UPDATE letters SET status = 'hidden' WHERE id = ?").run(id);
      break;
    case "delete":
      db.prepare("DELETE FROM letters WHERE id = ?").run(id);
      break;
    case "warn":
      db.prepare("UPDATE letters SET moderation_note = 'Sender warned by moderator' WHERE id = ?").run(id);
      break;
    default:
      return c.json({ error: "Invalid action." }, 400);
  }

  return c.json({ ok: true });
});

adminRouter.patch("/reports/:id", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ status: "reviewed" | "resolved"; removeContent?: boolean }>();

  const report = db
    .prepare(
      `SELECT r.* FROM reports r
       JOIN letters l ON l.id = r.letter_id
       WHERE r.id = ? AND l.school_id = ?`
    )
    .get(id, session.school_id) as { letter_id: string } | undefined;

  if (!report) return c.json({ error: "Report not found." }, 404);

  db.prepare("UPDATE reports SET status = ? WHERE id = ?").run(body.status, id);
  if (body.removeContent) {
    db.prepare("UPDATE letters SET status = 'hidden' WHERE id = ?").run(report.letter_id);
  }

  return c.json({ ok: true });
});
