import { Hono } from "jsr:@hono/hono@4";
import type { AppVariables } from "../auth.ts";
import { getSupabase } from "../client.ts";
import { mapStudent } from "../serializers.ts";

export const studentsRouter = new Hono<{ Variables: AppVariables }>();

studentsRouter.get("/search", async (c) => {
  const session = c.get("session");
  const q = (c.req.query("q") ?? "").trim().toLowerCase();
  const supabase = getSupabase();

  let query = supabase
    .from("students")
    .select("*")
    .eq("school_id", session.school_id)
    .eq("hide_from_search", false)
    .order("name")
    .limit(20);

  if (q) {
    query = query.or(`name.ilike.%${q}%,nickname.ilike.%${q}%`);
  }

  const { data: rows, error } = await query;
  if (error) return c.json({ error: "Search failed." }, 500);

  return c.json((rows ?? []).map(mapStudent));
});
