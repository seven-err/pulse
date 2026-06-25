import type { Letter, Song } from "../types/pulse";
import {
  mockInboxLetters,
  mockPublicPosts,
  mockSentLetters,
} from "./mockData";

const STORAGE_KEY = "pulse_demo_v1";
const DEFAULT_DEPARTMENT_ID = "dept-crmc-ccs";

type DemoState = {
  departmentId: string | null;
  allowReplies: boolean;
  inbox: Letter[];
  sent: Letter[];
  wall: Letter[];
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

function loadState(): DemoState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoState;
  } catch {
    return null;
  }
}

function saveState(state: DemoState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  notify();
}

function seedState(): DemoState {
  return {
    departmentId: DEFAULT_DEPARTMENT_ID,
    allowReplies: true,
    inbox: [...mockInboxLetters],
    sent: [...mockSentLetters],
    wall: [...mockPublicPosts],
  };
}

export function ensureDemoStore(): DemoState {
  const existing = loadState();
  if (existing) return existing;
  const seeded = seedState();
  saveState(seeded);
  return seeded;
}

export function resetDemoStore() {
  localStorage.removeItem(STORAGE_KEY);
  notify();
}

export function subscribeDemoStore(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getDemoDepartmentId(): string | null {
  return ensureDemoStore().departmentId;
}

export function setDemoDepartmentId(id: string | null) {
  const state = ensureDemoStore();
  saveState({ ...state, departmentId: id });
}

export function getDemoAllowReplies(): boolean {
  return ensureDemoStore().allowReplies;
}

export function setDemoAllowReplies(allow: boolean) {
  const state = ensureDemoStore();
  saveState({ ...state, allowReplies: allow });
}

export function getDemoInbox(filter: "all" | "unread" = "all") {
  const { departmentId, inbox } = ensureDemoStore();
  if (!departmentId) {
    return { letters: [] as Letter[], needsDepartment: true };
  }
  const letters = inbox.filter((l) => l.recipientId === departmentId);
  if (filter === "unread") {
    return { letters: letters.filter((l) => !l.isRead), needsDepartment: false };
  }
  return { letters, needsDepartment: false };
}

export function getDemoUnreadCount(): number {
  const { departmentId, inbox } = ensureDemoStore();
  if (!departmentId) return 0;
  return inbox.filter((l) => l.recipientId === departmentId && !l.isRead).length;
}

export function getDemoSentLetters(): Letter[] {
  return ensureDemoStore().sent;
}

export function getDemoWallPosts(): Letter[] {
  return ensureDemoStore().wall;
}

export function getDemoLetter(id: string): Letter | null {
  const state = ensureDemoStore();
  return (
    state.inbox.find((l) => l.id === id) ??
    state.sent.find((l) => l.id === id) ??
    state.wall.find((l) => l.id === id) ??
    null
  );
}

export function markDemoInboxRead(id: string) {
  const state = ensureDemoStore();
  const inbox = state.inbox.map((l) =>
    l.id === id ? { ...l, isRead: true, status: "read" as const } : l
  );
  saveState({ ...state, inbox });
}

export function reactDemoLetter(id: string, type: "heart" | "smile") {
  const state = ensureDemoStore();
  const bump = (letters: Letter[]) =>
    letters.map((l) =>
      l.id === id ? { ...l, reactions: { ...l.reactions, [type]: l.reactions[type] + 1 } } : l
    );
  saveState({
    ...state,
    inbox: bump(state.inbox),
    sent: bump(state.sent),
    wall: bump(state.wall),
  });
}

function formatRelative(ms: number): string {
  const mins = Math.floor(ms / 60_000);
  if (mins < 60) return `${mins || 1} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export type DemoSendPayload = {
  department: { id: string; name: string };
  song: Song;
  message: string;
  fontStyle: Letter["fontStyle"];
  senderName?: string;
  recipientHint?: string;
  publishToWall?: boolean;
};

export function addDemoSentLetter(payload: DemoSendPayload): Letter {
  const state = ensureDemoStore();
  const id = `demo-${Date.now()}`;
  const now = Date.now();
  const letter: Letter = {
    id,
    song: payload.song,
    message: payload.message,
    senderType: payload.senderName?.trim() ? "nickname" : "anonymous",
    senderName: payload.senderName?.trim() || undefined,
    recipientId: payload.department.id,
    recipientName: payload.department.name,
    recipientHint: payload.recipientHint?.trim() || undefined,
    createdAt: new Date(now).toISOString(),
    date: "Just now",
    isRead: true,
    reactions: { heart: 0, smile: 0 },
    fontStyle: payload.fontStyle,
    status: "sent",
    isPublic: Boolean(payload.publishToWall),
  };

  const inbox = [...state.inbox, { ...letter, isRead: false, status: "sent" as const }];
  const sent = [letter, ...state.sent];
  const wall = payload.publishToWall
    ? [
        {
          ...letter,
          isPublic: true,
          isRead: true,
          date: formatRelative(0),
          reactions: { heart: 0, smile: 0 },
        },
        ...state.wall,
      ]
    : state.wall;

  saveState({ ...state, inbox, sent, wall });
  return letter;
}
