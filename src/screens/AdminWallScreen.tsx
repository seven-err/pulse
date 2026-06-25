import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Globe, TrendingUp, Clock, Zap, Search, BellOff, Trash2 } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { SongCard } from "../components/SongCard";
import { AdminGateSkeleton } from "../components/skeletons";
import { moderateLetter } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";
import { useModeratorGate } from "../hooks/useModeratorGate";
import { useDepartments, useWall } from "../hooks/queries/usePulseQueries";
import { formatSenderDisplay } from "../utils/senderDisplay";
import { getLetterFontClass } from "../utils/letterFont";
import { RelativeTime } from "../components/RelativeTime";
import type { Department } from "../types/pulse";
import { pulseKeys } from "../lib/queryKeys";

const SORT_TABS = [
  { id: "trending", label: "Trending", icon: <TrendingUp size={13} strokeWidth={1.5} /> },
  { id: "recent", label: "Recent", icon: <Clock size={13} strokeWidth={1.5} /> },
  { id: "reacted", label: "Most Reacted", icon: <Zap size={13} strokeWidth={1.5} /> },
];

export function AdminWallScreen() {
  const queryClient = useQueryClient();
  const { apiEnabled, apiReady } = usePulseApi();
  const modReady = useModeratorGate();
  const [activeDept, setActiveDept] = useState<string | null>(null);
  const [activeSort, setActiveSort] = useState("recent");
  const [search, setSearch] = useState("");

  const { data: departments = [], isPending: deptPending } = useDepartments();
  const { data, isPending: wallPending } = useWall(activeSort, activeDept);
  const posts = data?.posts ?? [];
  const loading = !apiReady || (apiEnabled && (!modReady || deptPending || wallPending));

  if (loading) {
    return (
      <AppLayout hideNav>
        <Header title="Pulse Wall" />
        <AdminGateSkeleton />
      </AppLayout>
    );
  }

  const query = search.trim().toLowerCase();
  const filtered = query
    ? posts.filter((post) => {
        const haystack = [
          post.recipientHint,
          post.recipientName,
          post.message,
          post.song.title,
          post.song.artist,
          post.senderName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      })
    : posts;

  const handleModeration = async (id: string, action: "hide" | "delete") => {
    if (!apiEnabled || !id) {
      queryClient.setQueryData(
        pulseKeys.wall(activeSort, activeDept ?? "all"),
        (old: { posts: typeof posts } | undefined) =>
          old ? { posts: old.posts.filter((p) => p.id !== id) } : old
      );
      return;
    }
    await moderateLetter(id, action).catch(() => {});
    queryClient.invalidateQueries({ queryKey: pulseKeys.wall(activeSort, activeDept ?? "all") });
  };

  const deptLabel = (dept: Department) => dept.shortName ?? dept.name;

  return (
    <AppLayout hideNav>
      <Header title="Pulse Wall" />

      <div className="sticky top-[57px] z-30 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-4">
        <div className="flex items-center gap-2 mb-3">
          <Globe size={16} className="text-violet-400" strokeWidth={1.5} />
          <p className="text-stone-500 text-xs">Browse public posts by department</p>
        </div>

        <div className="relative mb-3">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-300"
            strokeWidth={1.5}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value.slice(0, 80))}
            placeholder="Search nickname, department, or message…"
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-violet-50/40 border border-violet-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-violet-100 focus:border-violet-200 transition-all text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 mb-3 scrollbar-hide">
          <button
            onClick={() => setActiveDept(null)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all duration-200 ${
              activeDept === null
                ? "bg-violet-500 text-white border-violet-500"
                : "bg-white text-stone-500 border-pink-100 hover:border-violet-200"
            }`}
          >
            All
          </button>
          {departments.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setActiveDept(dept.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all duration-200 ${
                activeDept === dept.id
                  ? "bg-violet-500 text-white border-violet-500"
                  : "bg-white text-stone-500 border-pink-100 hover:border-violet-200"
              }`}
            >
              {deptLabel(dept)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {SORT_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSort(tab.id)}
              className={`flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all duration-200 ${
                activeSort === tab.id
                  ? "bg-rose-500 text-white border-rose-500"
                  : "bg-white text-stone-500 border-pink-100 hover:border-rose-200"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-8">
        {filtered.length === 0 && (
          <p className="text-stone-400 text-sm text-center py-8">
            {query
              ? "No pulses match your search."
              : activeDept
                ? "No public posts for this department yet."
                : "No public wall posts yet."}
          </p>
        )}

        {filtered.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-2xl border border-pink-50 shadow-sm overflow-hidden"
              >
                <div className="p-4">
                  <SongCard song={post.song} compact showPlay />
                </div>

                <div className="px-4 pb-4">
                  <div
                    className="relative rounded-2xl overflow-hidden border border-pink-50 p-3 mb-3"
                    style={{ background: "linear-gradient(135deg, #fff9fb, #fdf4ff)" }}
                  >
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "repeating-linear-gradient(transparent, transparent 23px, rgba(244,63,94,0.05) 23px, rgba(244,63,94,0.05) 24px)",
                      }}
                    />
                    <div className="relative space-y-1 mb-2">
                      {post.recipientName && (
                        <p className="text-rose-300 text-[10px] tracking-wide uppercase">
                          To: {post.recipientName}
                        </p>
                      )}
                      {post.recipientHint?.trim() && (
                        <p className="text-rose-300/80 text-[10px] tracking-wide uppercase italic">
                          For: {post.recipientHint.trim()}
                        </p>
                      )}
                    </div>
                    <p
                      className={`relative text-stone-600 leading-relaxed line-clamp-4 ${getLetterFontClass(post.fontStyle, "sm")}`}
                    >
                      {post.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-stone-400">
                      {formatSenderDisplay(post)} ·{" "}
                      <RelativeTime value={post.createdAt} fallback={post.date} />
                    </span>
                    <span className="text-xs text-stone-300">
                      ♥ {post.reactions.heart} · 😊 {post.reactions.smile}
                    </span>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleModeration(post.id, "hide")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 text-stone-500 text-xs hover:bg-stone-100 transition-colors"
                    >
                      <BellOff size={12} strokeWidth={1.5} />
                      Hide
                    </button>
                    <button
                      onClick={() => handleModeration(post.id, "delete")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-400 text-xs hover:bg-red-100 transition-colors ml-auto"
                    >
                      <Trash2 size={12} strokeWidth={1.5} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </AppLayout>
  );
}
