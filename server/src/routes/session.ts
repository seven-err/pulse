import { Hono } from "hono";
import { db } from "../db/index.js";
import type { AppVariables } from "../lib/auth.js";
import { mapSession } from "../lib/serializers.js";

export const sessionRouter = new Hono<{ Variables: AppVariables }>();

sessionRouter.get("/me", (c) => {
  const session = c.get("session");
  const school = db
    .prepare("SELECT name FROM schools WHERE id = ?")
    .get(session.school_id) as { name: string };

  return c.json(mapSession(session, school.name));
});

sessionRouter.patch("/settings", async (c) => {
  const session = c.get("session");
  const body = await c.req.json<{
    departmentId?: string | null;
    allowReplies?: boolean;
  }>();

  const fields: string[] = [];
  const values: unknown[] = [];

  if (body.departmentId !== undefined) {
    if (body.departmentId) {
      const department = db
        .prepare("SELECT id FROM departments WHERE id = ? AND school_id = ?")
        .get(body.departmentId, session.school_id);
      if (!department) return c.json({ error: "Department not found in this school." }, 404);
    }
    fields.push("department_id = ?");
    values.push(body.departmentId);
  }
  if (body.allowReplies !== undefined) {
    fields.push("allow_replies = ?");
    values.push(body.allowReplies ? 1 : 0);
  }

  if (fields.length === 0) {
    return c.json({ error: "No settings to update." }, 400);
  }

  values.push(session.id);
  db.prepare(`UPDATE sessions SET ${fields.join(", ")} WHERE id = ?`).run(...values);

  const updated = db.prepare("SELECT * FROM sessions WHERE id = ?").get(session.id) as typeof session;
  const school = db.prepare("SELECT name FROM schools WHERE id = ?").get(updated.school_id) as { name: string };
  return c.json(mapSession(updated, school.name));
});

sessionRouter.delete("/", (c) => {
  const session = c.get("session");
  db.prepare("UPDATE letters SET sender_session_id = NULL WHERE sender_session_id = ?").run(session.id);
  db.prepare("DELETE FROM sessions WHERE id = ?").run(session.id);
  return c.json({ ok: true });
});
