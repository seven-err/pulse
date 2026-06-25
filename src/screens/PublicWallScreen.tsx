import { useState } from "react";
import { useNavigate } from "react-router";
import { Globe, Heart, Smile, TrendingUp, Clock, Zap, Plus, Search } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { ReportButton } from "../components/ReportButton";
import { SongCard } from "../components/SongCard";
import { WallPostSkeleton } from "../components/skeletons";
import type { Letter } from "../types/pulse";
import { reactToLetter } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";
import { reactDemoLetter } from "../data/demoStore";
import { useWall } from "../hooks/queries/usePulseQueries";
import { formatSenderDisplay } from "../utils/senderDisplay";
import { getLetterFontClass } from "../utils/letterFont";
import { RelativeTime } from "../components/RelativeTime";
import { useQueryClient } from "@tanstack/react-query";
import { pulseKeys } from "../lib/queryKeys";

const TABS = [
  { id: "trending", label: "Trending", icon: <TrendingUp size={13} strokeWidth={1.5} /> },
  { id: "recent", label: "Recent", icon: <Clock size={13} strokeWidth={1.5} /> },
  { id: "reacted", label: "Most Reacted", icon: <Zap size={13} strokeWidth={1.5} /> },
];

export function PublicWallScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { apiEnabled, apiReady } = usePulseApi();
  const [activeTab, setActiveTab] = useState("trending");
  const [reactedIds, setReactedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  const { data, isPending } = useWall(activeTab);
  const posts = data?.posts ?? [];
  const loading = !apiReady || isPending;

  const sorted = [...posts].sort((a, b) => {
    if (activeTab === "reacted") {
      return b.reactions.heart + b.reactions.smile - (a.reactions.heart + a.reactions.smile);
    }
    return 0;
  });

  const query = search.trim().toLowerCase();
  const filtered = query
    ? sorted.filter((post) => {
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
    : sorted;

  const handleReact = async (id: string) => {
    if (reactedIds.has(id)) return;
    setReactedIds((prev) => new Set(prev).add(id));
    if (apiEnabled) {
      reactToLetter(id, "heart").catch(() => {});
    } else {
      reactDemoLetter(id, "heart");
      queryClient.invalidateQueries({ queryKey: pulseKeys.wall(activeTab) });
    }
  };

  const senderDisplay = (post: Letter) => formatSenderDisplay(post);

  return (
    <AppLayout>
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-stone-400" strokeWidth={1.5} />
            <h1 className="text-stone-800" style={{ fontWeight: 300 }}>
              Pulse Wall
            </h1>
          </div>
          <button
            onClick={() => navigate("/send")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-white transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            <Plus size={13} />
            Post
          </button>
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
            placeholder="Search nickname or description…"
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-pink-50/50 border border-pink-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-200 transition-all text-sm"
          />
        </div>

        <div className="flex gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all duration-200 ${
                activeTab === tab.id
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

      <div className="px-5 py-4 space-y-4">
        {loading ? (
          <WallPostSkeleton count={3} />
        ) : (
          <>
            {filtered.length === 0 && query && (
              <p className="text-stone-400 text-sm text-center py-8">
                No pulses match — try another nickname or description.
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

                <div className="px-4 pb-3">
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
                      className={`relative text-stone-600 leading-relaxed line-clamp-3 ${getLetterFontClass(post.fontStyle, "sm")}`}
                    >
                      {post.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-stone-400">
                      {senderDisplay(post)} ·{" "}
                      <RelativeTime value={post.createdAt} fallback={post.date} />
                    </span>

                    <div className="flex items-center gap-2 ml-auto">
                      <button
                        onClick={() => handleReact(post.id)}
                        className={`flex items-center gap-1 transition-all duration-200 ${
                          reactedIds.has(post.id)
                            ? "text-rose-500"
                            : "text-stone-400 hover:text-rose-400"
                        }`}
                      >
                        <Heart
                          size={15}
                          strokeWidth={1.5}
                          fill={reactedIds.has(post.id) ? "currentColor" : "none"}
                        />
                        <span className="text-xs">
                          {post.reactions.heart + (reactedIds.has(post.id) ? 1 : 0)}
                        </span>
                      </button>
                      <button className="flex items-center gap-1 text-stone-400 hover:text-amber-400 transition-colors">
                        <Smile size={15} strokeWidth={1.5} />
                        <span className="text-xs">{post.reactions.smile}</span>
                      </button>
                      <ReportButton letterId={post.id} compact />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </AppLayout>
  );
}
