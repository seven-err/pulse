import type { Query, QueryCacheNotifyEvent, QueryClient } from "@tanstack/react-query";

export type CacheEventType = "hit" | "miss" | "refetch" | "prefetch";

export type CacheEvent = {
  id: number;
  time: number;
  type: CacheEventType;
  key: string;
};

export type CacheQueryRow = {
  key: string;
  status: string;
  fetchStatus: string;
  isStale: boolean;
  observers: number;
  updatedAt: number | null;
  age: string;
};

type Listener = () => void;

const MAX_EVENTS = 30;

let nextEventId = 1;
let events: CacheEvent[] = [];
const listeners = new Set<Listener>();
const prevFetchStatus = new Map<string, string>();
const recentHits = new Map<string, number>();
let attachedClient: QueryClient | null = null;

const HIT_DEDUPE_MS = 500;

function formatKey(key: unknown): string {
  if (!Array.isArray(key)) return String(key);
  return key
    .map((part) => (typeof part === "string" ? part : JSON.stringify(part)))
    .join(" › ");
}

function logEvent(type: CacheEventType, key: unknown) {
  const formatted = formatKey(key);

  if (type === "hit") {
    const last = recentHits.get(formatted) ?? 0;
    if (Date.now() - last < HIT_DEDUPE_MS) return;
    recentHits.set(formatted, Date.now());
  }

  events = [
    {
      id: nextEventId++,
      time: Date.now(),
      type,
      key: formatKey(key),
    },
    ...events,
  ].slice(0, MAX_EVENTS);
  listeners.forEach((cb) => cb());
}

function relativeAge(ms: number | null): string {
  if (!ms) return "—";
  const delta = Date.now() - ms;
  if (delta < 1000) return "just now";
  if (delta < 60_000) return `${Math.round(delta / 1000)}s ago`;
  return `${Math.round(delta / 60_000)}m ago`;
}

export function getCacheEvents(): CacheEvent[] {
  return events;
}

export function getCacheQueryRows(client: QueryClient): CacheQueryRow[] {
  return client
    .getQueryCache()
    .getAll()
    .filter((q) => Array.isArray(q.queryKey) && q.queryKey[0] === "pulse")
    .map((query) => ({
      key: formatKey(query.queryKey),
      status: query.state.status,
      fetchStatus: query.state.fetchStatus,
      isStale: query.isStale(),
      observers: query.getObserversCount(),
      updatedAt: query.state.dataUpdatedAt || null,
      age: relativeAge(query.state.dataUpdatedAt || null),
    }))
    .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}

export function getCacheStats(client: QueryClient) {
  const rows = getCacheQueryRows(client);
  const hits = events.filter((e) => e.type === "hit").length;
  const misses = events.filter((e) => e.type === "miss").length;
  const refetches = events.filter((e) => e.type === "refetch").length;
  const prefetches = events.filter((e) => e.type === "prefetch").length;

  return {
    hits,
    misses,
    refetches,
    prefetches,
    cachedQueries: rows.length,
    activeObservers: rows.reduce((sum, r) => sum + r.observers, 0),
  };
}

function recordHit(query: Query) {
  if (query.state.data === undefined) return;
  if (query.state.fetchStatus === "fetching") return;
  logEvent("hit", query.queryKey);
}

function handleCacheEvent(event: QueryCacheNotifyEvent) {
  const query = event.query as Query;
  const key = formatKey(query.queryKey);
  const current = query.state.fetchStatus;
  const previous = prevFetchStatus.get(key);

  if (event.type === "observerAdded") {
    recordHit(query);
  }

  if (event.type === "observerResultsUpdated") {
    recordHit(query);
  }

  if (event.type === "updated") {
    if (current === "fetching" && previous !== "fetching") {
      const hadData = query.state.data !== undefined;
      const isPrefetch = Boolean(query.meta?.prefetch);

      if (isPrefetch) {
        logEvent("prefetch", query.queryKey);
      } else if (hadData) {
        logEvent("refetch", query.queryKey);
      } else {
        logEvent("miss", query.queryKey);
      }
    }

    if (current === "idle" && previous === "fetching" && query.state.data !== undefined) {
      const isPrefetch = Boolean(query.meta?.prefetch);
      if (!isPrefetch && query.getObserversCount() > 0) {
        recordHit(query);
      }
    }
  }

  prevFetchStatus.set(key, current);
}

export function attachCacheDebug(client: QueryClient) {
  if (!import.meta.env.DEV || attachedClient === client) return;

  attachedClient = client;
  client.getQueryCache().subscribe(handleCacheEvent);
}

export function subscribeCacheDebug(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function clearCacheDebugEvents() {
  events = [];
  listeners.forEach((cb) => cb());
}
