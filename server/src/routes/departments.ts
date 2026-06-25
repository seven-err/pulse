import { Hono } from "hono";
import { db } from "../db/index.js";
import type { AppVariables } from "../lib/auth.js";

export const departmentsRouter = new Hono<{ Variables: AppVariables }>();

departmentsRouter.get("/", (c) => {
  const session = c.get("session");
  const rows = db
    .prepare(
      `SELECT id, name FROM departments
       WHERE school_id = ?
       ORDER BY sort_order ASC, name ASC`
    )
    .all(session.school_id) as Array<{ id: string; name: string }>;

  return c.json({ departments: rows });
});
