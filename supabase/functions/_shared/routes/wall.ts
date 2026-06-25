import { Hono } from "jsr:@hono/hono@4";
import type { AppVariables } from "../auth.ts";
import { formatRelativeTime } from "../auth.ts";
import { getSupabase } from "../client.ts";
import { mapLetter, mapSong } from "../serializers.ts";

export const wallRouter = new Hono<{ Variables: AppVariables }>();

async function getSong(songId: string) {
  const supabase = getSupabase();
  const { data } = await supabase.from("songs").select("*").eq("id", songId).maybeSingle();
  return data;
}

async function getDepartmentName(departmentId: string): Promise<string | undefined> {
  const supabase = getSupabase();
  const { data } = await supabase.from("departments").select("name").eq("id", departmentId).maybeSingle();
  return data?.name;
}

wallRouter.get("/", async (c) => {
  const session = c.get("session");
  const sort = c.req.query("sort") ?? "recent";
  const departmentId = c.req.query("department");
  const supabase = getSupabase();

  let query = supabase
    .from("letters")
    .select("*")
    .eq("school_id", session.school_id)
    .eq("is_public", true)
    .in("status", ["sent", "read"])
    .limit(30);

  if (departmentId) {
    query = query.eq("recipient_department_id", departmentId);
  }

  if (sort === "trending") {
    query = query.order("heart_count", { ascending: false }).order("smile_count", { ascending: false });
  } else if (sort === "reacted") {
    query = query.order("heart_count", { ascending: false }).order("smile_count", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data: rows, error } = await query;
  if (error) return c.json({ error: "Could not load wall." }, 500);

  const posts = [];
  for (const row of rows ?? []) {
    const song = await getSong(row.song_id);
    if (!song) continue;
    const deptName = row.recipient_department_id
      ? await getDepartmentName(row.recipient_department_id)
      : undefined;
    posts.push(mapLetter(row, mapSong(song), deptName, formatRelativeTime(row.created_at)));
  }

  return c.json({ posts });
});
