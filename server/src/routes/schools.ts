import { Hono } from "hono";
import { db } from "../db/index.js";
import { createSession } from "../db/seed.js";
import { timingSafeEqual } from "../lib/timing.js";

type SchoolRow = {
  id: string;
  name: string;
  access_code: string;
  moderator_access_code: string | null;
};

function findActiveSchool(code: string): SchoolRow | undefined {
  return db
    .prepare(
      `SELECT id, name, access_code, moderator_access_code
       FROM schools
       WHERE access_code = ? AND is_active = 1
       LIMIT 1`
    )
    .get(code) as SchoolRow | undefined;
}

function isValidModeratorCode(stored: string, submitted: string): boolean {
  const expected = stored.trim().toUpperCase();
  const mod = submitted.trim().toUpperCase();
  if (!expected || !mod) return false;
  return timingSafeEqual(mod, expected);
}

export const schoolsRouter = new Hono();

schoolsRouter.post("/verify", async (c) => {
  const body = await c.req.json<{ code?: string }>();
  const code = body.code?.trim().toUpperCase();

  if (!code) {
    return c.json({ error: "School code is required." }, 400);
  }

  const school = findActiveSchool(code);

  if (!school) {
    return c.json({ error: "Invalid school code. Please try again or scan your school QR code." }, 404);
  }

  const session = createSession(db, school.id);

  return c.json({
    school: { id: school.id, name: school.name },
    sessionToken: session.token,
    expiresAt: session.expiresAt,
  });
});

schoolsRouter.post("/moderator/verify", async (c) => {
  const body = await c.req.json<{ code?: string; modCode?: string }>();
  const code = body.code?.trim().toUpperCase();
  const modCode = body.modCode?.trim().toUpperCase();

  if (!code || !modCode) {
    return c.json({ error: "School code and moderator code are required." }, 400);
  }

  const school = findActiveSchool(code);

  if (!school?.moderator_access_code) {
    return c.json({ error: "Invalid school or moderator code." }, 404);
  }

  if (!isValidModeratorCode(school.moderator_access_code, modCode)) {
    return c.json({ error: "Invalid school or moderator code." }, 404);
  }

  const session = createSession(db, school.id, true);

  return c.json({
    school: { id: school.id, name: school.name },
    sessionToken: session.token,
    expiresAt: session.expiresAt,
  });
});
