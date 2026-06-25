import { Hono } from "jsr:@hono/hono@4";
import type { AppVariables } from "../auth.ts";
import { getSupabase } from "../client.ts";
import { mapSession } from "../serializers.ts";

export const sessionRouter = new Hono<{ Variables: AppVariables }>();

sessionRouter.get("/me", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();

  const { data: school, error } = await supabase
    .from("schools")
    .select("name")
    .eq("id", session.school_id)
    .single();

  if (error || !school) {
    return c.json({ error: "School not found." }, 404);
  }

  return c.json(mapSession(session, school.name));
});

sessionRouter.patch("/settings", async (c) => {
  const session = c.get("session");
  const body = await c.req.json<{
    departmentId?: string | null;
    allowReplies?: boolean;
  }>();

  const updates: Record<string, unknown> = {};

  if (body.departmentId !== undefined) {
    if (body.departmentId) {
      const supabase = getSupabase();
      const { data: department } = await supabase
        .from("departments")
        .select("id")
        .eq("id", body.departmentId)
        .eq("school_id", session.school_id)
        .maybeSingle();
      if (!department) return c.json({ error: "Department not found in this school." }, 404);
    }
    updates.department_id = body.departmentId;
  }
  if (body.allowReplies !== undefined) updates.allow_replies = body.allowReplies;

  if (Object.keys(updates).length === 0) {
    return c.json({ error: "No settings to update." }, 400);
  }

  const supabase = getSupabase();
  const { data: updated, error } = await supabase
    .from("sessions")
    .update(updates)
    .eq("id", session.id)
    .select("*")
    .single();

  if (error || !updated) {
    return c.json({ error: "Could not update settings." }, 500);
  }

  const { data: school } = await supabase.from("schools").select("name").eq("id", updated.school_id).single();
  return c.json(mapSession(updated, school?.name ?? ""));
});

sessionRouter.delete("/", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();
  await supabase.from("letters").update({ sender_session_id: null }).eq("sender_session_id", session.id);
  await supabase.from("sessions").delete().eq("id", session.id);
  return c.json({ ok: true });
});
