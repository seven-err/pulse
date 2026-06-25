import type { QueryClient } from "@tanstack/react-query";
import { pulseKeys } from "./queryKeys";

const STORAGE_KEY = "pulse_query_cache_v1";
const PERSIST_DEBOUNCE_MS = 400;

type PersistedQuery = {
  queryKey: readonly unknown[];
  data: unknown;
  dataUpdatedAt: number;
};

let persistTimer: ReturnType<typeof setTimeout> | null = null;

function shouldPersist(queryKey: readonly unknown[]): boolean {
  if (!Array.isArray(queryKey) || queryKey[0] !== pulseKeys.all[0]) return false;

  const segment = queryKey[1];
  if (segment === "letter") return false;
  if (segment === "admin") return false;
  if (segment === "songs" && queryKey[2] === "search") return false;

  return true;
}

export function hydratePulseCache(client: QueryClient) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const saved = JSON.parse(raw) as PersistedQuery[];
    if (!Array.isArray(saved)) return;

    for (const entry of saved) {
      if (!shouldPersist(entry.queryKey)) continue;

      const existing = client.getQueryCache().find({ queryKey: entry.queryKey });
      if (existing?.state.data !== undefined) continue;

      client.setQueryData(entry.queryKey, entry.data, {
        updatedAt: entry.dataUpdatedAt,
      });
    }
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}

export function persistPulseCache(client: QueryClient) {
  try {
    const payload: PersistedQuery[] = client
      .getQueryCache()
      .getAll()
      .filter((q) => shouldPersist(q.queryKey) && q.state.data !== undefined)
      .map((q) => ({
        queryKey: q.queryKey,
        data: q.state.data,
        dataUpdatedAt: q.state.dataUpdatedAt,
      }));

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* quota exceeded or circular JSON — skip */
  }
}

export function schedulePersistPulseCache(client: QueryClient) {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistPulseCache(client);
    persistTimer = null;
  }, PERSIST_DEBOUNCE_MS);
}

export function clearPersistedPulseCache() {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function attachPulseCachePersistence(client: QueryClient) {
  hydratePulseCache(client);

  return client.getQueryCache().subscribe((event) => {
    if (event.type === "updated" || event.type === "removed") {
      schedulePersistPulseCache(client);
    }
  });
}
