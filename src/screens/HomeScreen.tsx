import { useNavigate } from "react-router";
import { Send, Inbox, Globe, Mail, Music, Bell, Sparkles } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { FloatingLetters } from "../components/FloatingLetters";
import { SongCard } from "../components/SongCard";
import { usePulseApi } from "../context/PulseProvider";
import { useUnreadCount } from "../hooks/useUnreadCount";
import { usePrefetchPulseTabs } from "../hooks/queries/prefetchPulseTabs";
import { useSessionProfile } from "../hooks/queries/usePulseQueries";
import { mockStats } from "../data/mockData";
import { ensureDemoStore } from "../data/demoStore";
import { HomeGreetingSkeleton } from "../components/skeletons";

export function HomeScreen() {
  const navigate = useNavigate();
  const { apiEnabled, apiReady } = usePulseApi();
  const unreadCount = useUnreadCount();
  const { data: profile, isPending } = useSessionProfile();
  usePrefetchPulseTabs();

  if (!apiEnabled && apiReady) {
    ensureDemoStore();
  }

  const schoolName = apiEnabled
    ? profile?.schoolName
    : "Cebu Roosevelt Memorial Colleges (CRMC)";

  const cards = [
    {
      icon: <Send size={22} strokeWidth={1.5} />,
      label: "Send a Song Letter",
      description: "Pick a department, choose a song, send anonymously",
      path: "/send",
      bg: "bg-rose-50",
      iconColor: "text-rose-500",
    },
    {
      icon: <Inbox size={22} strokeWidth={1.5} />,
      label: "View My Inbox",
      description: "See anonymous pulses for your department",
      path: "/inbox",
      bg: "bg-violet-50",
      iconColor: "text-violet-500",
    },
    {
      icon: <Globe size={22} strokeWidth={1.5} />,
      label: "Public Pulse Wall",
      description: "Browse anonymous song letters",
      path: "/wall",
      bg: "bg-pink-50",
      iconColor: "text-pink-500",
    },
    {
      icon: <Mail size={22} strokeWidth={1.5} />,
      label: "Sent Letters",
      description: "Track your sent pulses",
      path: "/sent",
      bg: "bg-purple-50",
      iconColor: "text-purple-500",
    },
  ];

  const greetingLoading = apiEnabled && (!apiReady || isPending);

  return (
    <AppLayout>
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            <Music size={14} className="text-white" strokeWidth={1.5} />
          </div>
          <span className="text-stone-800 text-sm">Pulse</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(unreadCount > 0 ? "/inbox?tab=Unread" : "/inbox")}
            aria-label={unreadCount > 0 ? `${unreadCount} unread pulses` : "View inbox"}
            className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center hover:bg-pink-100 transition-colors relative"
          >
            <Bell size={15} className="text-rose-400" strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-medium flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="px-5 pt-6 pb-4">
        {greetingLoading ? (
          <HomeGreetingSkeleton />
        ) : (
          <div className="mb-6">
            <h1 className="text-stone-800" style={{ fontWeight: 300 }}>
              What do you want to <span className="text-rose-500">send</span> today?
            </h1>
            <p className="text-stone-400 text-sm mt-1">
              {schoolName} · Anonymous Mode On
            </p>
            {!apiEnabled && (
              <p className="text-amber-600 text-xs mt-1.5 flex items-center gap-1">
                <Sparkles size={12} />
                Demo mode — sample pulses with playable previews
              </p>
            )}
          </div>
        )}

        {!apiEnabled && (
          <div className="mb-5 p-4 rounded-2xl bg-white border border-pink-50 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-stone-600 text-sm">On campus today</p>
              <span className="text-rose-500 text-xs font-medium">
                {mockStats.lettersSentToday} pulses sent
              </span>
            </div>
            <p className="text-stone-400 text-xs mb-2">Trending song right now</p>
            {mockStats.trendingSong && (
              <SongCard song={mockStats.trendingSong} showPlay compact />
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-6">
          {cards.map((card) => (
            <button
              key={card.path}
              onClick={() => navigate(card.path)}
              className="group flex flex-col items-start p-4 rounded-2xl bg-white border border-pink-50 shadow-sm hover:shadow-md transition-all duration-200 active:scale-95 text-left"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.bg} ${card.iconColor} group-hover:scale-105 transition-transform duration-200`}
              >
                {card.icon}
              </div>
              <p className="text-stone-700 text-sm leading-snug">{card.label}</p>
              <p className="text-stone-400 mt-1 leading-snug" style={{ fontSize: "11px" }}>
                {card.description}
              </p>
            </button>
          ))}
        </div>

        <FloatingLetters />
      </div>
    </AppLayout>
  );
}
