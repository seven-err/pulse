import { Hono } from "jsr:@hono/hono@4";
import type { AppVariables } from "../auth.ts";
import { formatRelativeTime } from "../auth.ts";
import { getSupabase } from "../client.ts";

export const adminRouter = new Hono<{ Variables: AppVariables }>();

function startOfTodayIso() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

adminRouter.get("/school-code", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();

  const { data: school, error } = await supabase
    .from("schools")
    .select("access_code, name")
    .eq("id", session.school_id)
    .single();

  if (error || !school) return c.json({ error: "School not found." }, 404);

  return c.json({
    accessCode: school.access_code,
    schoolName: school.name,
  });
});

adminRouter.get("/stats", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();
  const schoolId = session.school_id;
  const todayStart = startOfTodayIso();

  const [
    pendingFlags,
    reported,
    activeToday,
    wallPosts,
    lettersSentToday,
    anonymousPulses,
    lettersForTrending,
  ] = await Promise.all([
    supabase.from("letters").select("*", { count: "exact", head: true }).eq("school_id", schoolId).eq("status", "pending"),
    supabase.from("reports").select("*, letters!inner(school_id)", { count: "exact", head: true }).eq("letters.school_id", schoolId).eq("status", "pending"),
    supabase.from("letters").select("sender_session_id").eq("school_id", schoolId).gte("created_at", todayStart),
    supabase.from("letters").select("*", { count: "exact", head: true }).eq("school_id", schoolId).eq("is_public", true),
    supabase.from("letters").select("*", { count: "exact", head: true }).eq("school_id", schoolId).gte("created_at", todayStart),
    supabase.from("letters").select("*", { count: "exact", head: true }).eq("school_id", schoolId).eq("identity_type", "anonymous").gte("created_at", todayStart),
    supabase.from("letters").select("song_id, songs(id, title, artist, cover_color)").eq("school_id", schoolId),
  ]);

  const uniqueSenders = new Set((activeToday.data ?? []).map((r) => r.sender_session_id));

  let trendingSong: { id: string; title: string; artist: string; coverColor: string } | null = null;
  const songCounts = new Map<string, { song: { id: string; title: string; artist: string; cover_color: string }; count: number }>();
  for (const row of lettersForTrending.data ?? []) {
    const song = row.songs as { id: string; title: string; artist: string; cover_color: string } | null;
    if (!song) continue;
    const existing = songCounts.get(song.id);
    if (existing) existing.count += 1;
    else songCounts.set(song.id, { song, count: 1 });
  }
  let maxCount = 0;
  for (const { song, count } of songCounts.values()) {
    if (count > maxCount) {
      maxCount = count;
      trendingSong = { id: song.id, title: song.title, artist: song.artist, coverColor: song.cover_color };
    }
  }

  return c.json({
    pendingFlags: pendingFlags.count ?? 0,
    reportedLetters: reported.count ?? 0,
    activeUsersToday: uniqueSenders.size,
    publicWallPosts: wallPosts.count ?? 0,
    lettersSentToday: lettersSentToday.count ?? 0,
    trendingSong,
    anonymousPulses: anonymousPulses.count ?? 0,
  });
});

adminRouter.get("/queue", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();

  const { data: rows, error } = await supabase
    .from("letters")
    .select("id, message, status, created_at, moderation_note, songs(title), recipient_department_id, recipient_student_id")
    .eq("school_id", session.school_id)
    .in("status", ["pending", "blocked"])
    .order("created_at", { ascending: false });

  if (error) return c.json({ error: "Could not load queue." }, 500);

  const items = [];
  for (const row of rows ?? []) {
    let recipientName: string | undefined;
    if (row.recipient_department_id) {
      const { data: dept } = await supabase
        .from("departments")
        .select("name")
        .eq("id", row.recipient_department_id)
        .maybeSingle();
      recipientName = dept?.name;
    } else if (row.recipient_student_id) {
      const { data: student } = await supabase
        .from("students")
        .select("name")
        .eq("id", row.recipient_student_id)
        .maybeSingle();
      recipientName = student?.name;
    }
    items.push({
      id: row.id,
      message: row.message,
      status: row.status,
      created_at: row.created_at,
      moderation_note: row.moderation_note,
      song_title: (row.songs as { title: string } | null)?.title,
      recipient_name: recipientName,
    });
  }

  return c.json({ items });
});

adminRouter.get("/reports", async (c) => {
  const session = c.get("session");
  const status = c.req.query("status");
  const supabase = getSupabase();

  let query = supabase
    .from("reports")
    .select("*, letters!inner(message, school_id)")
    .eq("letters.school_id", session.school_id)
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data: rows, error } = await query;
  if (error) return c.json({ error: "Could not load reports." }, 500);

  const reports = (rows ?? []).map((r) => ({
    id: r.id,
    reason: r.reason,
    contentPreview: `"${String((r.letters as { message: string }).message).slice(0, 80)}..."`,
    date: formatRelativeTime(r.created_at),
    status: r.status,
  }));

  return c.json({ reports });
});

adminRouter.patch("/letters/:id", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ action: "approve" | "hide" | "delete" | "warn" }>();
  const supabase = getSupabase();

  const { data: letter } = await supabase
    .from("letters")
    .select("id")
    .eq("id", id)
    .eq("school_id", session.school_id)
    .maybeSingle();

  if (!letter) return c.json({ error: "Letter not found." }, 404);

  switch (body.action) {
    case "approve":
      await supabase.from("letters").update({ status: "sent", moderation_note: null }).eq("id", id);
      break;
    case "hide":
      await supabase.from("letters").update({ status: "hidden" }).eq("id", id);
      break;
    case "delete":
      await supabase.from("letters").delete().eq("id", id);
      break;
    case "warn":
      await supabase.from("letters").update({ moderation_note: "Sender warned by moderator" }).eq("id", id);
      break;
    default:
      return c.json({ error: "Invalid action." }, 400);
  }

  return c.json({ ok: true });
});

adminRouter.patch("/reports/:id", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ status: "reviewed" | "resolved"; removeContent?: boolean }>();
  const supabase = getSupabase();

  const { data: report } = await supabase
    .from("reports")
    .select("letter_id, letters!inner(school_id)")
    .eq("id", id)
    .eq("letters.school_id", session.school_id)
    .maybeSingle();

  if (!report) return c.json({ error: "Report not found." }, 404);

  await supabase.from("reports").update({ status: body.status }).eq("id", id);
  if (body.removeContent) {
    await supabase.from("letters").update({ status: "hidden" }).eq("id", report.letter_id);
  }

  return c.json({ ok: true });
});
