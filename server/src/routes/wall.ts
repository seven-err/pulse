import { Hono } from "hono";
import { db } from "../db/index.js";
import type { AppVariables } from "../lib/auth.js";
import { formatRelativeTime } from "../lib/auth.js";
import { mapLetter, mapSong } from "../lib/serializers.js";

export const wallRouter = new Hono<{ Variables: AppVariables }>();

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

wallRouter.get("/", (c) => {
  const session = c.get("session");
  const sort = c.req.query("sort") ?? "recent";
  const departmentId = c.req.query("department");

  let orderBy = "l.created_at DESC";
  if (sort === "trending") orderBy = "(l.heart_count + l.smile_count) DESC, l.created_at DESC";
  if (sort === "reacted") orderBy = "l.heart_count DESC, l.smile_count DESC";

  let sql = `SELECT l.*, d.name as recipient_name FROM letters l
       LEFT JOIN departments d ON d.id = l.recipient_department_id
       WHERE l.school_id = ? AND l.is_public = 1 AND l.status IN ('sent', 'read')`;
  const params: unknown[] = [session.school_id];
  if (departmentId) {
    sql += " AND l.recipient_department_id = ?";
    params.push(departmentId);
  }
  sql += ` ORDER BY ${orderBy} LIMIT 30`;

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;

  const posts = rows.map((row) => {
    const song = mapSong(getSong(row.song_id as string)!);
    return mapLetter(row, song, row.recipient_name as string | undefined, formatRelativeTime(row.created_at as string));
  });

  return c.json({ posts });
});
