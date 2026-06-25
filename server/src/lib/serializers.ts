import type { SessionRow } from "../lib/auth.js";
import { toIsoTimestamp } from "../lib/auth.js";

export interface ApiSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  coverColor: string;
  previewUrl?: string | null;
}

export interface ApiStudent {
  id: string;
  name: string;
  nickname: string;
  grade: string;
  avatarColor: string;
  initials: string;
}

export interface ApiLetter {
  id: string;
  song: ApiSong;
  message: string;
  senderType: "anonymous" | "named" | "nickname";
  senderName?: string;
  recipientId?: string;
  recipientName?: string;
  recipientHint?: string;
  createdAt: string;
  date: string;
  isRead: boolean;
  reactions: { heart: number; smile: number };
  fontStyle: "classic" | "handwritten" | "elegant" | "typewriter";
  status?: "sent" | "read" | "hidden" | "blocked" | "pending";
  isPublic?: boolean;
}

export function mapSong(row: {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover_color: string;
  preview_url?: string | null;
}): ApiSong {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album,
    duration: row.duration,
    coverColor: row.cover_color,
    previewUrl: row.preview_url,
  };
}

export function mapStudent(row: {
  id: string;
  name: string;
  nickname: string;
  grade: string;
  avatar_color: string;
  initials: string;
}): ApiStudent {
  return {
    id: row.id,
    name: row.name,
    nickname: row.nickname,
    grade: row.grade,
    avatarColor: row.avatar_color,
    initials: row.initials,
  };
}

export function mapLetter(
  row: Record<string, unknown>,
  song: ApiSong,
  recipientName?: string,
  dateLabel?: string
): ApiLetter {
  return {
    id: row.id as string,
    song,
    message: row.message as string,
    senderType: row.identity_type as ApiLetter["senderType"],
    senderName: (row.sender_display as string) || undefined,
    recipientId: (row.recipient_department_id ?? row.recipient_student_id) as string | undefined,
    recipientName,
    recipientHint: (row.recipient_hint as string) || undefined,
    createdAt: toIsoTimestamp((row.created_at as string) ?? new Date().toISOString()),
    date: dateLabel ?? (row.created_at as string),
    isRead: Boolean(row.is_read),
    reactions: {
      heart: row.heart_count as number,
      smile: row.smile_count as number,
    },
    fontStyle: row.font_style as ApiLetter["fontStyle"],
    status: row.status as ApiLetter["status"],
    isPublic: Boolean(row.is_public),
  };
}

export function mapSession(session: SessionRow, schoolName: string) {
  return {
    id: session.id,
    schoolId: session.school_id,
    schoolName,
    studentId: session.student_id,
    departmentId: session.department_id,
    nickname: session.nickname,
    displayName: session.display_name,
    defaultAnonymous: Boolean(session.default_anonymous),
    allowReplies: Boolean(session.allow_replies),
    hideFromSearch: Boolean(session.hide_from_search),
    isModerator: Boolean(session.is_moderator),
    expiresAt: session.expires_at,
  };
}
