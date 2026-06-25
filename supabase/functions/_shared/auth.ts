import type { Context, Next } from "jsr:@hono/hono@4";
import { getSupabase } from "./client.ts";

export interface SessionRow {
  id: string;
  school_id: string;
  token: string;
  student_id: string | null;
  department_id: string | null;
  nickname: string | null;
  display_name: string | null;
  default_anonymous: boolean;
  allow_replies: boolean;
  hide_from_search: boolean;
  is_moderator: boolean;
  expires_at: string;
}

export type AppVariables = {
  session: SessionRow;
};

export async function requireSession(c: Context<{ Variables: AppVariables }>, next: Next) {
  const header = c.req.header("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return c.json({ error: "Missing session token." }, 401);
  }

  const supabase = getSupabase();
  const { data: session, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error || !session) {
    return c.json({ error: "Invalid session." }, 401);
  }

  if (new Date(session.expires_at) < new Date()) {
    return c.json({ error: "Session expired." }, 401);
  }

  c.set("session", session as SessionRow);
  await next();
}

export async function requireModerator(c: Context<{ Variables: AppVariables }>, next: Next) {
  const session = c.get("session");
  if (!session.is_moderator) {
    return c.json({ error: "Moderator access required." }, 403);
  }
  await next();
}

export function parseTimestamp(value: string): Date {
  if (!value) return new Date(NaN);
  if (value.includes("T")) return new Date(value);
  return new Date(value.replace(" ", "T") + "Z");
}

export function formatRelativeTime(isoDate: string): string {
  const date = parseTimestamp(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return "Just now";

  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

export function toIsoTimestamp(value: string): string {
  const date = parseTimestamp(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
}
