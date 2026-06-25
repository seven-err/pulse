import { Hono } from "hono";
import { db } from "../db/index.js";
import type { AppVariables } from "../lib/auth.js";
import { mapStudent } from "../lib/serializers.js";

export const studentsRouter = new Hono<{ Variables: AppVariables }>();

studentsRouter.get("/search", (c) => {
  const session = c.get("session");
  const q = (c.req.query("q") ?? "").trim().toLowerCase();

  const rows = db
    .prepare(
      `SELECT * FROM students
       WHERE school_id = ?
         AND hide_from_search = 0
         AND (? = '' OR lower(name) LIKE ? OR lower(nickname) LIKE ?)
       ORDER BY name
       LIMIT 20`
    )
    .all(session.school_id, q, `%${q}%`, `%${q}%`) as Array<{
    id: string;
    name: string;
    nickname: string;
    grade: string;
    avatar_color: string;
    initials: string;
  }>;

  return c.json(rows.map(mapStudent));
});
