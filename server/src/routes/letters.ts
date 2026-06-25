import { Hono } from "hono";
import { randomUUID } from "node:crypto";
import { db } from "../db/index.js";
import type { AppVariables } from "../lib/auth.js";
import { formatRelativeTime } from "../lib/auth.js";
import { moderateMessage } from "../lib/moderation.js";
import { mapLetter, mapSong } from "../lib/serializers.js";

export const lettersRouter = new Hono<{ Variables: AppVariables }>();

function getSong(songId: string) {
  return db.prepare("SELECT * FROM songs WHERE id = ?").get(songId) as
    | {
        id: string;
        title: string;
        artist: string;
        album: string;
        duration: string;
        cover_color: string;
        preview_url: string | null;
      }
    | undefined;
}


lettersRouter.post("/", async (c) => {
  const session = c.get("session");
  const body = await c.req.json<{
    recipientDepartmentId: string;
    songId: string;
    message: string;
    fontStyle: string;
    senderName?: string;
    recipientHint?: string;
    publishToWall?: boolean;
  }>();

  const moderation = moderateMessage(body.message ?? "");
  if (!moderation.allowed) {
    return c.json(
      {
        error: moderation.reason,
        flagged: moderation.flagged,
        code: moderation.flagged ? "MODERATION_BLOCKED" : "VALIDATION_ERROR",
      },
      moderation.flagged ? 422 : 400
    );
  }

  const department = db
    .prepare("SELECT id, name FROM departments WHERE id = ? AND school_id = ?")
    .get(body.recipientDepartmentId, session.school_id) as { id: string; name: string } | undefined;

  if (!department) return c.json({ error: "Department not found." }, 404);
  if (!getSong(body.songId)) return c.json({ error: "Song not found." }, 404);

  const id = randomUUID();
  const status = "sent";
  const senderDisplay = (body.senderName ?? "").trim().slice(0, 40) || null;
  const identityType = senderDisplay ? "nickname" : "anonymous";
  const recipientHint = (body.recipientHint ?? "").trim().slice(0, 80) || null;

  db.prepare(
    `INSERT INTO letters (
      id, school_id, sender_session_id, recipient_department_id, recipient_hint, song_id, message,
      font_style, identity_type, sender_display, status, is_public
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    session.school_id,
    session.id,
    body.recipientDepartmentId,
    recipientHint,
    body.songId,
    body.message.trim(),
    body.fontStyle,
    identityType,
    senderDisplay,
    status,
    body.publishToWall ? 1 : 0
  );

  const song = mapSong(getSong(body.songId)!);
  return c.json(
    mapLetter(
      {
        id,
        message: body.message,
        identity_type: identityType,
        sender_display: senderDisplay,
        is_read: 0,
        heart_count: 0,
        smile_count: 0,
        font_style: body.fontStyle,
        status,
        is_public: body.publishToWall ? 1 : 0,
        recipient_department_id: department.id,
        recipient_hint: recipientHint,
        created_at: new Date().toISOString(),
      },
      song,
      department.name,
      "Just now"
    ),
    201
  );
});

lettersRouter.get("/inbox", (c) => {
  const session = c.get("session");
  const filter = c.req.query("filter") ?? "all";

  if (!session.department_id) {
    return c.json({ letters: [], needsDepartment: true });
  }

  let sql = `SELECT l.*, d.name as recipient_name FROM letters l
    JOIN departments d ON d.id = l.recipient_department_id
    WHERE l.recipient_department_id = ? AND l.status IN ('sent', 'read')`;

  if (filter === "unread") sql += " AND l.is_read = 0";

  sql += " ORDER BY l.created_at DESC";

  const rows = db.prepare(sql).all(session.department_id) as Array<Record<string, unknown>>;
  const letters = rows.map((row) => {
    const song = mapSong(getSong(row.song_id as string)!);
    return mapLetter(row, song, row.recipient_name as string, formatRelativeTime(row.created_at as string));
  });

  return c.json({ letters, needsDepartment: false });
});

lettersRouter.get("/sent", (c) => {
  const session = c.get("session");
  const rows = db
    .prepare(
      `SELECT l.*, d.name as recipient_name FROM letters l
       JOIN departments d ON d.id = l.recipient_department_id
       WHERE l.sender_session_id = ?
       ORDER BY l.created_at DESC`
    )
    .all(session.id) as Array<Record<string, unknown>>;

  const letters = rows.map((row) => {
    const song = mapSong(getSong(row.song_id as string)!);
    return mapLetter(row, song, row.recipient_name as string, formatRelativeTime(row.created_at as string));
  });

  return c.json({ letters });
});

lettersRouter.get("/:id", (c) => {
  const session = c.get("session");
  const id = c.req.param("id");

  const row = db
    .prepare(
      `SELECT l.*, d.name as recipient_name FROM letters l
       LEFT JOIN departments d ON d.id = l.recipient_department_id
       WHERE l.id = ? AND l.school_id = ?`
    )
    .get(id, session.school_id) as Record<string, unknown> | undefined;

  if (!row) return c.json({ error: "Letter not found." }, 404);

  const canView =
    row.sender_session_id === session.id ||
    (session.department_id && row.recipient_department_id === session.department_id) ||
    (row.is_public === 1 && row.status === "sent");

  if (!canView) return c.json({ error: "Not allowed to view this letter." }, 403);

  if (session.department_id === row.recipient_department_id && row.is_read === 0) {
    db.prepare("UPDATE letters SET is_read = 1, status = 'read' WHERE id = ?").run(id);
    row.is_read = 1;
    row.status = "read";
  }

  const song = mapSong(getSong(row.song_id as string)!);
  return c.json(mapLetter(row, song, row.recipient_name as string, formatRelativeTime(row.created_at as string)));
});

lettersRouter.post("/:id/reactions", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ type: "heart" | "smile" | "save" }>();

  const letter = db.prepare("SELECT * FROM letters WHERE id = ? AND school_id = ?").get(id, session.school_id);
  if (!letter) return c.json({ error: "Letter not found." }, 404);

  if (body.type === "save") {
    db.prepare("INSERT OR IGNORE INTO letter_saves (session_id, letter_id) VALUES (?, ?)").run(session.id, id);
    return c.json({ ok: true, saved: true });
  }

  const column = body.type === "heart" ? "heart_count" : "smile_count";
  db.prepare(`UPDATE letters SET ${column} = ${column} + 1 WHERE id = ?`).run(id);
  const updated = db.prepare("SELECT heart_count, smile_count FROM letters WHERE id = ?").get(id) as {
    heart_count: number;
    smile_count: number;
  };

  return c.json({ ok: true, reactions: { heart: updated.heart_count, smile: updated.smile_count } });
});

lettersRouter.post("/:id/report", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ reason: string; description?: string }>();

  if (!body.reason?.trim()) return c.json({ error: "Reason is required." }, 400);

  const letter = db.prepare("SELECT id FROM letters WHERE id = ? AND school_id = ?").get(id, session.school_id);
  if (!letter) return c.json({ error: "Letter not found." }, 404);

  const reportId = randomUUID();
  db.prepare(
    "INSERT INTO reports (id, letter_id, reporter_session_id, reason, description) VALUES (?, ?, ?, ?, ?)"
  ).run(reportId, id, session.id, body.reason, body.description ?? null);

  return c.json({ ok: true, reportId }, 201);
});

lettersRouter.post("/:id/block", (c) => {
  const session = c.get("session");
  const id = c.req.param("id");

  const letter = db
    .prepare("SELECT sender_session_id FROM letters WHERE id = ? AND school_id = ?")
    .get(id, session.school_id) as { sender_session_id: string } | undefined;

  if (!letter) return c.json({ error: "Letter not found." }, 404);
  if (!letter.sender_session_id) {
    return c.json({ error: "Cannot block this sender." }, 400);
  }
  if (letter.sender_session_id === session.id) {
    return c.json({ error: "Cannot block yourself." }, 400);
  }

  db.prepare(
    "INSERT INTO blocks (id, blocker_session_id, blocked_session_id) VALUES (?, ?, ?)"
  ).run(randomUUID(), session.id, letter.sender_session_id);

  return c.json({ ok: true });
});

lettersRouter.delete("/:id", (c) => {
  return c.json({ error: "Only moderators can delete posted letters." }, 403);
});

lettersRouter.delete("/:id", (c) => {
  return c.json({ error: "Only moderators can delete posted letters." }, 403);
});
