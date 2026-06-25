import { useParams, useNavigate, useLocation } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Heart, Smile, Bookmark, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { SongCard } from "../components/SongCard";
import { ReportButton } from "../components/ReportButton";
import { SafetyNotice } from "../components/SafetyNotice";
import { OpenLetterSkeleton } from "../components/skeletons";
import { reactToLetter } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";
import { markDemoInboxRead, reactDemoLetter } from "../data/demoStore";
import { useLetter } from "../hooks/queries/usePulseQueries";
import { pulseKeys } from "../lib/queryKeys";
import { formatSenderDisplay } from "../utils/senderDisplay";
import { getLetterFontClass } from "../utils/letterFont";
import { RelativeTime } from "../components/RelativeTime";

export function OpenLetterScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useLocation();
  const isSentView = location.pathname.startsWith("/letter/");
  const { apiEnabled, apiReady } = usePulseApi();
  const { data: letter, isPending } = useLetter(id);
  const loading = !apiReady || isPending;

  useEffect(() => {
    if (!letter || isSentView) return;
    if (!apiEnabled) {
      markDemoInboxRead(letter.id);
      return;
    }
    queryClient.invalidateQueries({ queryKey: pulseKeys.inbox("all") });
    queryClient.invalidateQueries({ queryKey: pulseKeys.inbox("unread") });
  }, [letter, isSentView, apiEnabled, queryClient]);

  const [reactions, setReactions] = useState({ heart: 0, smile: 0 });
  const [saved, setSaved] = useState(false);
  const [reacted, setReacted] = useState<string | null>(null);

  useEffect(() => {
    if (letter) setReactions(letter.reactions);
  }, [letter]);

  const handleReact = async (type: "heart" | "smile") => {
    if (!letter || reacted === type) return;
    setReacted(type);
    setReactions((r) => ({ ...r, [type]: r[type] + 1 }));
    if (apiEnabled && letter.id) {
      reactToLetter(letter.id, type).catch(() => {});
    } else if (!apiEnabled) {
      reactDemoLetter(letter.id, type);
    }
  };

  if (loading) {
    return (
      <AppLayout hideNav>
        <Header title={isSentView ? "Sent Pulse" : "Received Pulse"} />
        <OpenLetterSkeleton />
      </AppLayout>
    );
  }

  if (!letter) {
    return (
      <AppLayout hideNav>
        <Header title={isSentView ? "Sent Pulse" : "Received Pulse"} />
        <p className="text-center text-stone-400 text-sm py-16">Letter not found.</p>
      </AppLayout>
    );
  }

  const fontClass = getLetterFontClass(letter.fontStyle);

  return (
    <AppLayout hideNav>
      <Header
        title={isSentView ? "Sent Pulse" : "Received Pulse"}
        rightAction={
          !isSentView ? (
            <div className="flex items-center gap-1">
              <ReportButton letterId={letter.id} compact />
            </div>
          ) : undefined
        }
      />

      <div className="px-5 pt-4 pb-8 space-y-4">
        <SongCard song={letter.song} showPlay />

        <div
          className="relative rounded-3xl overflow-hidden border border-pink-100 shadow-sm"
          style={{ background: "linear-gradient(135deg, #fff9fb 0%, #fdf4ff 100%)" }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "repeating-linear-gradient(transparent, transparent 27px, rgba(244,63,94,0.06) 27px, rgba(244,63,94,0.06) 28px)",
            }}
          />
          <div className="absolute top-3 right-3 text-rose-200 text-lg">✦</div>
          <div className="relative p-6">
            {letter.recipientName && (
              <p className="text-rose-300 text-xs mb-2 tracking-wide uppercase">
                To: {letter.recipientName}
              </p>
            )}
            {letter.recipientHint && (
              <p className="text-rose-300 text-xs mb-2 tracking-wide uppercase italic">
                For: {letter.recipientHint}
              </p>
            )}
            <p className="text-rose-300 text-xs mb-4 tracking-wide uppercase">
              From: {formatSenderDisplay(letter)}
            </p>
            <p className={`text-stone-700 whitespace-pre-wrap ${fontClass}`}>{letter.message}</p>
            <div className="mt-6 pt-4 border-t border-pink-100 flex items-center justify-end">
              <RelativeTime
                value={letter.createdAt}
                fallback={letter.date}
                className="text-stone-300 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleReact("heart")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition-all duration-200 ${
              reacted === "heart"
                ? "bg-rose-50 border-rose-200 text-rose-500"
                : "bg-white border-pink-100 text-stone-400 hover:border-rose-200"
            }`}
          >
            <Heart size={16} strokeWidth={1.5} fill={reacted === "heart" ? "#f43f5e" : "none"} />
            <span className="text-sm">{reactions.heart}</span>
          </button>
          <button
            onClick={() => handleReact("smile")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition-all duration-200 ${
              reacted === "smile"
                ? "bg-amber-50 border-amber-200 text-amber-500"
                : "bg-white border-pink-100 text-stone-400 hover:border-amber-200"
            }`}
          >
            <Smile size={16} strokeWidth={1.5} />
            <span className="text-sm">{reactions.smile}</span>
          </button>
          <button
            onClick={() => {
              setSaved(!saved);
              if (apiEnabled && !saved) reactToLetter(letter.id, "save").catch(() => {});
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border transition-all duration-200 ml-auto ${
              saved
                ? "bg-violet-50 border-violet-200 text-violet-500"
                : "bg-white border-pink-100 text-stone-400 hover:border-violet-200"
            }`}
          >
            <Bookmark size={16} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        {!isSentView && <SafetyNotice />}

        {!isSentView && (
          <button
            onClick={() => navigate("/send")}
            className="w-full py-3.5 rounded-full text-white text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            <Send size={15} strokeWidth={1.5} />
            Reply with a Pulse
          </button>
        )}
      </div>
    </AppLayout>
  );
}
