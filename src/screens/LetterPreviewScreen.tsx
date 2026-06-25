import { useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Edit3, Send } from "lucide-react";
import { useState } from "react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { SongCard } from "../components/SongCard";
import { SafetyNotice } from "../components/SafetyNotice";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { ApiError, isRemoteApiConfigured, sendLetter, shouldUseLiveApi } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";
import { addDemoSentLetter } from "../data/demoStore";
import { pulseKeys } from "../lib/queryKeys";
import { formatSenderDisplay } from "../utils/senderDisplay";
import { getLetterFontClass } from "../utils/letterFont";
import { hasSession } from "../api/sessionStorage";
import type { Department, Song } from "../types/pulse";

type LetterPreviewState = {
  department: Department;
  song: Song;
  message: string;
  fontStyle: string;
  senderName?: string;
  recipientHint?: string;
  publishToWall?: boolean;
};

export function LetterPreviewScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const location = useLocation();
  const { apiEnabled } = usePulseApi();
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const state = location.state as LetterPreviewState | null;

  const [senderName, setSenderName] = useState(state?.senderName ?? "");

  if (!state) {
    return (
      <AppLayout hideNav>
        <Header title="Preview" />
        <div className="px-5 pt-8 text-center text-stone-400">
          No letter to preview. <button onClick={() => navigate("/send")} className="text-rose-500">Start over</button>
        </div>
      </AppLayout>
    );
  }

  const handleSend = async () => {
    const trimmedSender = senderName.trim();
    const trimmedHint = state.recipientHint?.trim();
    setSendError("");

    const canUseApi = shouldUseLiveApi(apiEnabled) && hasSession();
    const isCatalogSongId = /^[0-9a-f-]{36}$/i.test(state.song.id);

    if (canUseApi && !isCatalogSongId) {
      setSendError("Please search and select your song again before sending.");
      return;
    }

    if (canUseApi && state.department.id) {
      setSending(true);
      try {
        await sendLetter({
          recipientDepartmentId: state.department.id,
          songId: state.song.id,
          message: state.message,
          fontStyle: state.fontStyle,
          senderName: trimmedSender || undefined,
          recipientHint: trimmedHint || undefined,
          publishToWall: state.publishToWall,
        });
        queryClient.invalidateQueries({ queryKey: pulseKeys.sent() });
        queryClient.invalidateQueries({ queryKey: [...pulseKeys.all, "wall"] });
        navigate("/send/success", {
          state: {
            ...state,
            senderName: trimmedSender,
            publishToWall: state.publishToWall,
          },
        });
      } catch (err) {
        if (err instanceof ApiError && err.code === "MODERATION_BLOCKED") {
          navigate("/moderation");
          return;
        }
        setSendError(err instanceof ApiError ? err.message : "Could not send your pulse. Please try again.");
        setSending(false);
      }
      return;
    }

    if (!canUseApi) {
      if (isRemoteApiConfigured && !hasSession()) {
        setSendError("Your session expired. Go back and enter your school code again.");
        return;
      }
      if (!apiEnabled) {
        setSending(true);
        addDemoSentLetter({
          department: state.department,
          song: state.song,
          message: state.message,
          fontStyle: state.fontStyle as "classic" | "handwritten" | "elegant" | "typewriter",
          senderName: trimmedSender || undefined,
          recipientHint: trimmedHint || undefined,
          publishToWall: state.publishToWall,
        });
        queryClient.invalidateQueries({ queryKey: pulseKeys.all });
        navigate("/send/success", {
          state: {
            ...state,
            senderName: trimmedSender,
            publishToWall: state.publishToWall,
          },
        });
        return;
      }
      setSendError("Could not reach the Pulse server. Check your connection and try again.");
      return;
    }

    navigate("/send/success", { state: { ...state, senderName: trimmedSender } });
  };

  const { department, song, message, fontStyle, recipientHint } = state;
  const fromLabel = formatSenderDisplay({
    senderType: senderName.trim() ? "nickname" : "anonymous",
    senderName: senderName.trim() || undefined,
  });

  const fontClass = getLetterFontClass(fontStyle);

  return (
    <AppLayout hideNav>
      <Header title="Letter Preview" />
      <div className="px-5 pt-4 pb-8 space-y-4">
        <p className="text-stone-400 text-sm text-center">This is how your pulse will look</p>

        <SongCard song={song} showPlay />

        <div className="relative rounded-3xl overflow-hidden border border-pink-100 shadow-sm"
          style={{ background: "linear-gradient(135deg, #fff9fb 0%, #fdf4ff 100%)" }}>

          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "repeating-linear-gradient(transparent, transparent 27px, rgba(244,63,94,0.06) 27px, rgba(244,63,94,0.06) 28px)" }} />

          <div className="absolute top-3 right-3 text-rose-200 text-lg">✦</div>

          <div className="relative p-6">
            <p className="text-rose-300 text-xs mb-1 tracking-wide uppercase">To: {department.name}</p>
            <p className="text-rose-300/80 text-xs mb-3 tracking-wide italic">
              For: {recipientHint?.trim() || "—"}
            </p>
            <div className="flex items-center gap-2 mb-4">
              <p className="text-rose-300 text-xs tracking-wide uppercase shrink-0">From:</p>
              <input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value.slice(0, 40))}
                placeholder="Anonymous"
                className="flex-1 px-2 py-1 rounded-lg bg-white/70 border border-pink-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-rose-100 text-xs uppercase tracking-wide"
              />
            </div>
            {!senderName.trim() && (
              <p className="text-stone-300 text-[10px] -mt-2 mb-3">Showing as: {fromLabel}</p>
            )}

            <p className={`text-stone-700 whitespace-pre-wrap ${fontClass}`}>
              {message}
            </p>
          </div>
        </div>

        <SafetyNotice />

        {sendError && (
          <p className="text-red-500 text-sm text-center px-2">{sendError}</p>
        )}

        <div className="flex gap-3 pt-2">
          <SecondaryButton
            onClick={() =>
              navigate("/send", {
                state: {
                  ...state,
                  senderName: senderName.trim(),
                  returnStep: 1,
                },
              })
            }
            className="flex-1"
            icon={<Edit3 size={15} strokeWidth={1.5} />}
          >
            Edit Letter
          </SecondaryButton>
          <PrimaryButton
            onClick={handleSend}
            loading={sending}
            disabled={sending}
            className="flex-1"
            icon={!sending ? <Send size={15} strokeWidth={1.5} /> : undefined}
          >
            {sending ? "Sending…" : "Send Now"}
          </PrimaryButton>
        </div>
      </div>
    </AppLayout>
  );
}
