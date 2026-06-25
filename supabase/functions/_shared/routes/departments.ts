import { Hono } from "jsr:@hono/hono@4";
import { getSupabase } from "../client.ts";
import type { AppVariables } from "../auth.ts";

export const departmentsRouter = new Hono<{ Variables: AppVariables }>();

departmentsRouter.get("/", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();

  const { data: departments, error } = await supabase
    .from("departments")
    .select("id, name")
    .eq("school_id", session.school_id)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) return c.json({ error: "Could not load departments." }, 500);
  return c.json({ departments: departments ?? [] });
});
