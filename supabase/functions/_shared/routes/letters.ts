import { Hono } from "jsr:@hono/hono@4";
import type { AppVariables } from "../auth.ts";
import { formatRelativeTime } from "../auth.ts";
import { getSupabase } from "../client.ts";
import { moderateMessage } from "../moderation.ts";
import { mapLetter, mapSong } from "../serializers.ts";

export const lettersRouter = new Hono<{ Variables: AppVariables }>();

type SongRow = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover_color: string;
  preview_url: string | null;
};

async function getSong(songId: string): Promise<SongRow | null> {
  const supabase = getSupabase();
  const { data } = await supabase.from("songs").select("*").eq("id", songId).maybeSingle();
  return data;
}

async function getDepartmentName(departmentId: string): Promise<string | undefined> {
  const supabase = getSupabase();
  const { data } = await supabase.from("departments").select("name").eq("id", departmentId).maybeSingle();
  return data?.name;
}

lettersRouter.post("/", async (c) => {
  const session = c.get("session");
  const body = await c.req.json<{
    recipientDepartmentId: string;
    songId: string;
    message: string;
    fontStyle: string;
    senderName?: string;
    recipientHint?: string;
    publishToWall?: boolean;
  }>();

  const moderation = moderateMessage(body.message ?? "");
  if (!moderation.allowed) {
    return c.json(
      {
        error: moderation.reason,
        flagged: moderation.flagged,
        code: moderation.flagged ? "MODERATION_BLOCKED" : "VALIDATION_ERROR",
      },
      moderation.flagged ? 422 : 400
    );
  }

  const supabase = getSupabase();
  const { data: department } = await supabase
    .from("departments")
    .select("id, name")
    .eq("id", body.recipientDepartmentId)
    .eq("school_id", session.school_id)
    .maybeSingle();

  if (!department) return c.json({ error: "Department not found." }, 404);

  const song = await getSong(body.songId);
  if (!song) return c.json({ error: "Song not found." }, 404);

  const id = crypto.randomUUID();
  const status = "sent";
  const senderDisplay = (body.senderName ?? "").trim().slice(0, 40) || null;
  const identityType = senderDisplay ? "nickname" : "anonymous";
  const recipientHint = (body.recipientHint ?? "").trim().slice(0, 80) || null;

  const { error } = await supabase.from("letters").insert({
    id,
    school_id: session.school_id,
    sender_session_id: session.id,
    recipient_department_id: body.recipientDepartmentId,
    recipient_hint: recipientHint,
    song_id: body.songId,
    message: body.message.trim(),
    font_style: body.fontStyle,
    identity_type: identityType,
    sender_display: senderDisplay,
    status,
    is_public: Boolean(body.publishToWall),
  });

  if (error) return c.json({ error: "Could not send letter." }, 500);

  return c.json(
    mapLetter(
      {
        id,
        message: body.message,
        identity_type: identityType,
        sender_display: senderDisplay,
        is_read: false,
        heart_count: 0,
        smile_count: 0,
        font_style: body.fontStyle,
        status,
        is_public: Boolean(body.publishToWall),
        recipient_department_id: department.id,
        recipient_hint: recipientHint,
        created_at: new Date().toISOString(),
      },
      mapSong(song),
      department.name,
      "Just now"
    ),
    201
  );
});

lettersRouter.get("/inbox", async (c) => {
  const session = c.get("session");
  const filter = c.req.query("filter") ?? "all";

  if (!session.department_id) {
    return c.json({ letters: [], needsDepartment: true });
  }

  const supabase = getSupabase();
  let query = supabase
    .from("letters")
    .select("*")
    .eq("recipient_department_id", session.department_id)
    .in("status", ["sent", "read"])
    .order("created_at", { ascending: false });

  if (filter === "unread") query = query.eq("is_read", false);

  const { data: rows, error } = await query;
  if (error) return c.json({ error: "Could not load inbox." }, 500);

  const letters = [];
  for (const row of rows ?? []) {
    const song = await getSong(row.song_id);
    if (!song) continue;
    const deptName = row.recipient_department_id
      ? await getDepartmentName(row.recipient_department_id)
      : undefined;
    letters.push(mapLetter(row, mapSong(song), deptName, formatRelativeTime(row.created_at)));
  }

  return c.json({ letters, needsDepartment: false });
});

lettersRouter.get("/sent", async (c) => {
  const session = c.get("session");
  const supabase = getSupabase();

  const { data: rows, error } = await supabase
    .from("letters")
    .select("*")
    .eq("sender_session_id", session.id)
    .order("created_at", { ascending: false });

  if (error) return c.json({ error: "Could not load sent letters." }, 500);

  const letters = [];
  for (const row of rows ?? []) {
    const song = await getSong(row.song_id);
    if (!song) continue;
    const deptName = row.recipient_department_id
      ? await getDepartmentName(row.recipient_department_id)
      : undefined;
    letters.push(mapLetter(row, mapSong(song), deptName, formatRelativeTime(row.created_at)));
  }

  return c.json({ letters });
});

lettersRouter.get("/:id", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const supabase = getSupabase();

  const { data: row, error } = await supabase
    .from("letters")
    .select("*")
    .eq("id", id)
    .eq("school_id", session.school_id)
    .maybeSingle();

  if (error || !row) return c.json({ error: "Letter not found." }, 404);

  const canView =
    row.sender_session_id === session.id ||
    (session.department_id && row.recipient_department_id === session.department_id) ||
    (row.is_public && row.status === "sent");

  if (!canView) return c.json({ error: "Not allowed to view this letter." }, 403);

  if (session.department_id === row.recipient_department_id && !row.is_read) {
    await supabase.from("letters").update({ is_read: true, status: "read" }).eq("id", id);
    row.is_read = true;
    row.status = "read";
  }

  const song = await getSong(row.song_id);
  if (!song) return c.json({ error: "Song not found." }, 404);

  const deptName = row.recipient_department_id
    ? await getDepartmentName(row.recipient_department_id)
    : undefined;
  return c.json(mapLetter(row, mapSong(song), deptName, formatRelativeTime(row.created_at)));
});

lettersRouter.post("/:id/reactions", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ type: "heart" | "smile" | "save" }>();
  const supabase = getSupabase();

  const { data: letter } = await supabase
    .from("letters")
    .select("id")
    .eq("id", id)
    .eq("school_id", session.school_id)
    .maybeSingle();

  if (!letter) return c.json({ error: "Letter not found." }, 404);

  if (body.type === "save") {
    await supabase.from("letter_saves").upsert(
      { session_id: session.id, letter_id: id },
      { onConflict: "session_id,letter_id", ignoreDuplicates: true }
    );
    return c.json({ ok: true, saved: true });
  }

  const column = body.type === "heart" ? "heart_count" : "smile_count";
  const { data: current } = await supabase.from("letters").select("heart_count, smile_count").eq("id", id).single();
  if (!current) return c.json({ error: "Letter not found." }, 404);

  const nextValue = (current[column] as number) + 1;
  await supabase.from("letters").update({ [column]: nextValue }).eq("id", id);

  const heart = column === "heart_count" ? nextValue : current.heart_count;
  const smile = column === "smile_count" ? nextValue : current.smile_count;

  return c.json({ ok: true, reactions: { heart, smile } });
});

lettersRouter.post("/:id/report", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const body = await c.req.json<{ reason: string; description?: string }>();

  if (!body.reason?.trim()) return c.json({ error: "Reason is required." }, 400);

  const supabase = getSupabase();
  const { data: letter } = await supabase
    .from("letters")
    .select("id")
    .eq("id", id)
    .eq("school_id", session.school_id)
    .maybeSingle();

  if (!letter) return c.json({ error: "Letter not found." }, 404);

  const reportId = crypto.randomUUID();
  const { error } = await supabase.from("reports").insert({
    id: reportId,
    letter_id: id,
    reporter_session_id: session.id,
    reason: body.reason,
    description: body.description ?? null,
  });

  if (error) return c.json({ error: "Could not submit report." }, 500);
  return c.json({ ok: true, reportId }, 201);
});

lettersRouter.post("/:id/block", async (c) => {
  const session = c.get("session");
  const id = c.req.param("id");
  const supabase = getSupabase();

  const { data: letter } = await supabase
    .from("letters")
    .select("sender_session_id")
    .eq("id", id)
    .eq("school_id", session.school_id)
    .maybeSingle();

  if (!letter) return c.json({ error: "Letter not found." }, 404);
  if (!letter.sender_session_id) {
    return c.json({ error: "Cannot block this sender." }, 400);
  }
  if (letter.sender_session_id === session.id) {
    return c.json({ error: "Cannot block yourself." }, 400);
  }

  await supabase.from("blocks").insert({
    id: crypto.randomUUID(),
    blocker_session_id: session.id,
    blocked_session_id: letter.sender_session_id,
  });

  return c.json({ ok: true });
});

lettersRouter.delete("/:id", (c) => {
  return c.json({ error: "Only moderators can delete posted letters." }, 403);
});
