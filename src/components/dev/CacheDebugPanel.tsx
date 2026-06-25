import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Database, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import {
  attachCacheDebug,
  clearCacheDebugEvents,
  getCacheEvents,
  getCacheQueryRows,
  getCacheStats,
  subscribeCacheDebug,
  type CacheEvent,
  type CacheQueryRow,
} from "../../lib/cacheDebug";

const EVENT_STYLES: Record<CacheEvent["type"], string> = {
  hit: "text-emerald-600 bg-emerald-50",
  miss: "text-rose-600 bg-rose-50",
  refetch: "text-amber-600 bg-amber-50",
  prefetch: "text-violet-600 bg-violet-50",
};

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function CacheDebugPanel() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    attachCacheDebug(queryClient);
    return subscribeCacheDebug(() => setTick((n) => n + 1));
  }, [queryClient]);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [open]);

  if (!import.meta.env.DEV) return null;

  const stats = getCacheStats(queryClient);
  const rows = getCacheQueryRows(queryClient);
  const events = getCacheEvents();

  return (
    <div className="fixed top-3 right-3 z-[60] pointer-events-none">
      <div className="pointer-events-auto flex flex-col items-end gap-2 max-w-[min(100vw-1.5rem,22rem)]">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-stone-900/90 text-white text-[10px] font-medium shadow-lg backdrop-blur-sm hover:bg-stone-800 transition-colors"
        >
          <Database size={12} />
          Cache
          <span className="text-emerald-300">{stats.hits}</span>
          <span className="text-stone-500">/</span>
          <span className="text-rose-300">{stats.misses}</span>
          {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {open && (
          <div className="w-full rounded-2xl border border-stone-200 bg-white/95 backdrop-blur-xl shadow-2xl overflow-hidden text-[10px]">
            <div className="px-3 py-2 border-b border-stone-100 bg-stone-50/80">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-stone-700">React Query cache</p>
                <button
                  type="button"
                  onClick={() => clearCacheDebugEvents()}
                  className="flex items-center gap-1 text-stone-400 hover:text-stone-600"
                >
                  <Trash2 size={10} />
                  Clear log
                </button>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1 text-center">
                <Stat label="Hits" value={stats.hits} tone="emerald" />
                <Stat label="Misses" value={stats.misses} tone="rose" />
                <Stat label="Refetch" value={stats.refetches} tone="amber" />
                <Stat label="Prefetch" value={stats.prefetches} tone="violet" />
              </div>
              <p className="mt-1.5 text-stone-400">
                {stats.cachedQueries} cached · {stats.activeObservers} observers
              </p>
            </div>

            <div className="max-h-36 overflow-y-auto border-b border-stone-100">
              <p className="sticky top-0 px-3 py-1 bg-white text-stone-500 font-medium">
                Event log
              </p>
              {events.length === 0 ? (
                <p className="px-3 pb-2 text-stone-300">Navigate tabs to see hits and misses.</p>
              ) : (
                events.map((event) => (
                  <div
                    key={event.id}
                    className="px-3 py-1 flex items-center gap-2 border-t border-stone-50 first:border-t-0"
                  >
                    <span
                      className={`px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide ${EVENT_STYLES[event.type]}`}
                    >
                      {event.type}
                    </span>
                    <span className="text-stone-400 shrink-0">{formatTime(event.time)}</span>
                    <span className="text-stone-600 truncate">{event.key}</span>
                  </div>
                ))
              )}
            </div>

            <div className="max-h-40 overflow-y-auto">
              <p className="sticky top-0 px-3 py-1 bg-white text-stone-500 font-medium">
                Cached queries
              </p>
              {rows.length === 0 ? (
                <p className="px-3 pb-2 text-stone-300">No pulse queries cached yet.</p>
              ) : (
                rows.map((row) => <QueryRow key={row.key} row={row} />)
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "emerald" | "rose" | "amber" | "violet";
}) {
  const tones = {
    emerald: "text-emerald-600",
    rose: "text-rose-600",
    amber: "text-amber-600",
    violet: "text-violet-600",
  };

  return (
    <div className="rounded-lg bg-white border border-stone-100 py-1">
      <p className={`font-semibold ${tones[tone]}`}>{value}</p>
      <p className="text-stone-400">{label}</p>
    </div>
  );
}

function QueryRow({ row }: { row: CacheQueryRow }) {
  return (
    <div className="px-3 py-1.5 border-t border-stone-50 first:border-t-0">
      <p className="text-stone-700 font-medium truncate">{row.key}</p>
      <div className="mt-0.5 flex flex-wrap gap-1.5 text-stone-400">
        <span>{row.status}</span>
        <span>·</span>
        <span>{row.fetchStatus}</span>
        <span>·</span>
        <span className={row.isStale ? "text-amber-500" : "text-emerald-500"}>
          {row.isStale ? "stale" : "fresh"}
        </span>
        <span>·</span>
        <span>{row.age}</span>
        {row.observers > 0 && (
          <>
            <span>·</span>
            <span>{row.observers} obs</span>
          </>
        )}
      </div>
    </div>
  );
}
