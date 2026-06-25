import { Hono } from "jsr:@hono/hono@4";
import { getSupabase } from "../client.ts";
import { timingSafeEqual } from "../guards.ts";

export const schoolsRouter = new Hono();

type SchoolRow = {
  id: string;
  name: string;
  access_code: string;
  moderator_access_code: string | null;
};

async function createSession(
  supabase: ReturnType<typeof getSupabase>,
  schoolId: string,
  isModerator: boolean
) {
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const { error: insertError } = await supabase.from("sessions").insert({
    id,
    school_id: schoolId,
    token,
    is_moderator: isModerator,
    expires_at: expiresAt,
  });

  if (insertError) return null;
  return { token, expiresAt };
}

async function findActiveSchool(supabase: ReturnType<typeof getSupabase>, code: string) {
  const { data: school, error } = await supabase
    .from("schools")
    .select("id, name, access_code, moderator_access_code")
    .eq("access_code", code)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !school) return null;
  return school as SchoolRow;
}

function isValidModeratorCode(stored: string, submitted: string): boolean {
  const expected = stored.trim().toUpperCase();
  const mod = submitted.trim().toUpperCase();
  if (!expected || !mod) return false;
  return timingSafeEqual(mod, expected);
}

schoolsRouter.post("/verify", async (c) => {
  const body = await c.req.json<{ code?: string }>();
  const code = body.code?.trim().toUpperCase();

  if (!code) {
    return c.json({ error: "School code is required." }, 400);
  }

  const supabase = getSupabase();
  const school = await findActiveSchool(supabase, code);

  if (!school) {
    return c.json({ error: "Invalid school code. Please try again or scan your school QR code." }, 404);
  }

  const session = await createSession(supabase, school.id, false);
  if (!session) {
    return c.json({ error: "Could not create session." }, 500);
  }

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

  const supabase = getSupabase();
  const school = await findActiveSchool(supabase, code);

  if (!school?.moderator_access_code) {
    return c.json({ error: "Invalid school or moderator code." }, 404);
  }

  if (!isValidModeratorCode(school.moderator_access_code, modCode)) {
    return c.json({ error: "Invalid school or moderator code." }, 404);
  }

  const session = await createSession(supabase, school.id, true);
  if (!session) {
    return c.json({ error: "Could not create session." }, 500);
  }

  return c.json({
    school: { id: school.id, name: school.name },
    sessionToken: session.token,
    expiresAt: session.expiresAt,
  });
});
