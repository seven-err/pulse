import type { Department, Letter, Report, Song, Student } from "../types/pulse";
import { filterPlayableSongs } from "../utils/songPreview";
import { getSessionToken } from "./sessionStorage";

const BASE = import.meta.env.VITE_API_URL ?? "";
const API_KEY = import.meta.env.VITE_PULSE_API_KEY ?? "";

/** True when the build targets Supabase/production (not local Vite proxy). */
export const isRemoteApiConfigured = Boolean(BASE.trim());

/** When true, use local demo data instead of the remote API (e.g. Vercel showcase). */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

export function shouldUseLiveApi(apiEnabled: boolean): boolean {
  return !isDemoMode && (apiEnabled || isRemoteApiConfigured);
}

function apiHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...extra,
  };
  if (API_KEY) headers["X-Pulse-Api-Key"] = API_KEY;
  return headers;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getSessionToken();
  const headers = apiHeaders(init?.headers as Record<string, string>);
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.error ?? "Request failed", res.status, data.code);
  }
  return data as T;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/health`, { headers: apiHeaders() });
    return res.ok;
  } catch {
    return false;
  }
}

export async function verifySchool(code: string) {
  return request<{
    school: { id: string; name: string };
    sessionToken: string;
    expiresAt: string;
  }>("/api/schools/verify", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export async function verifyModerator(code: string, modCode: string) {
  return request<{
    school: { id: string; name: string };
    sessionToken: string;
    expiresAt: string;
  }>("/api/schools/moderator/verify", {
    method: "POST",
    body: JSON.stringify({ code, modCode }),
  });
}

export async function getSessionProfile() {
  return request<{
    schoolName: string;
    departmentId: string | null;
    departmentName?: string | null;
    allowReplies: boolean;
    isModerator: boolean;
  }>("/api/session/me");
}

export async function updateSessionSettings(settings: {
  departmentId?: string | null;
  allowReplies?: boolean;
}) {
  return request("/api/session/settings", {
    method: "PATCH",
    body: JSON.stringify(settings),
  });
}

export async function clearServerSession() {
  return request("/api/session", { method: "DELETE" });
}

export async function getDepartments(): Promise<Department[]> {
  const data = await request<{ departments: Department[] }>("/api/departments");
  return data.departments;
}

export async function searchSongs(q: string): Promise<Song[]> {
  const res = await fetch(`${BASE}/api/songs/search?q=${encodeURIComponent(q)}`, {
    headers: apiHeaders(),
  });
  const data = await res.json().catch(() => ([]));
  if (!res.ok) throw new ApiError((data as { error?: string }).error ?? "Search failed", res.status);
  return filterPlayableSongs(Array.isArray(data) ? data : []);
}

export async function getTrendingSongs(): Promise<Song[]> {
  const res = await fetch(`${BASE}/api/songs/trending`, { headers: apiHeaders() });
  const data = await res.json().catch(() => ([]));
  if (!res.ok) throw new ApiError((data as { error?: string }).error ?? "Trending unavailable", res.status);
  return filterPlayableSongs(Array.isArray(data) ? data : []);
}

export async function searchStudents(q: string): Promise<Student[]> {
  return request(`/api/students/search?q=${encodeURIComponent(q)}`);
}

export async function sendLetter(payload: {
  recipientDepartmentId: string;
  songId: string;
  message: string;
  fontStyle: string;
  senderName?: string;
  recipientHint?: string;
  publishToWall?: boolean;
}) {
  return request<Letter>("/api/letters", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getInbox(filter = "all") {
  return request<{ letters: Letter[]; needsDepartment?: boolean }>(
    `/api/letters/inbox?filter=${filter}`
  );
}

export async function getSentLetters() {
  return request<{ letters: Letter[] }>("/api/letters/sent");
}

export async function getLetter(id: string) {
  return request<Letter>(`/api/letters/${id}`);
}

export async function reactToLetter(id: string, type: "heart" | "smile" | "save") {
  return request(`/api/letters/${id}/reactions`, {
    method: "POST",
    body: JSON.stringify({ type }),
  });
}

export async function reportLetter(id: string, reason: string, description?: string) {
  return request(`/api/letters/${id}/report`, {
    method: "POST",
    body: JSON.stringify({ reason, description }),
  });
}

export async function blockSender(id: string) {
  return request(`/api/letters/${id}/block`, { method: "POST" });
}

export async function getWall(sort = "recent", departmentId?: string) {
  const params = new URLSearchParams({ sort });
  if (departmentId) params.set("department", departmentId);
  return request<{ posts: Letter[] }>(`/api/wall?${params}`);
}

export async function getAdminStats() {
  return request<{
    pendingFlags: number;
    reportedLetters: number;
    activeUsersToday: number;
    publicWallPosts: number;
    lettersSentToday: number;
    trendingSong: Song | null;
    anonymousPulses: number;
  }>("/api/admin/stats");
}

export async function getAdminReports(status?: string) {
  return request<{ reports: Report[] }>(
    `/api/admin/reports${status ? `?status=${status}` : ""}`
  );
}

export async function getAdminQueue() {
  return request<{
    items: Array<{
      id: string;
      message: string;
      status: string;
      created_at: string;
      moderation_note?: string | null;
      song_title?: string;
      recipient_name?: string;
    }>;
  }>("/api/admin/queue");
}

export async function getAdminSchoolCode() {
  return request<{ accessCode: string; schoolName: string }>("/api/admin/school-code");
}

export async function moderateLetter(
  id: string,
  action: "approve" | "hide" | "delete" | "warn"
) {
  return request(`/api/admin/letters/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  });
}

export async function updateAdminReport(
  id: string,
  status: "reviewed" | "resolved",
  removeContent?: boolean
) {
  return request(`/api/admin/reports/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status, removeContent }),
  });
}
