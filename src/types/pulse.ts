export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  coverColor: string;
  previewUrl?: string | null;
}

export interface Department {
  id: string;
  name: string;
  shortName?: string;
  logoUrl?: string;
}

export interface Student {
  id: string;
  name: string;
  nickname: string;
  grade: string;
  avatarColor: string;
  initials: string;
}

export interface Letter {
  id: string;
  song: Song;
  message: string;
  senderType: "anonymous" | "named" | "nickname";
  senderName?: string;
  recipientId?: string;
  recipientName?: string;
  recipientHint?: string;
  createdAt?: string;
  date: string;
  isRead: boolean;
  reactions: { heart: number; smile: number };
  fontStyle: "classic" | "handwritten" | "elegant" | "typewriter";
  status?: "sent" | "read" | "hidden";
  isPublic?: boolean;
}

export interface Report {
  id: string;
  reason: string;
  contentPreview: string;
  date: string;
  status: "pending" | "reviewed" | "resolved";
}

export interface HomeStats {
  lettersSentToday: number;
  trendingSong: Song | null;
  anonymousPulses: number;
}

export const emptyHomeStats: HomeStats = {
  lettersSentToday: 0,
  trendingSong: null,
  anonymousPulses: 0,
};
