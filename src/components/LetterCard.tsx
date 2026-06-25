import { Music, Heart, Clock, Eye, EyeOff } from "lucide-react";
import type { Letter } from "../types/pulse";
import { formatSenderDisplay } from "../utils/senderDisplay";
import { getLetterFontClass } from "../utils/letterFont";
import { RelativeTime } from "./RelativeTime";

interface LetterCardProps {
  letter: Letter;
  onClick?: () => void;
  variant?: "inbox" | "sent" | "public";
}

const senderLabel = (letter: Letter) => formatSenderDisplay(letter);

export function LetterCard({ letter, onClick, variant = "inbox" }: LetterCardProps) {
  const isUnread = !letter.isRead && variant === "inbox";

  return (
    <div
      onClick={onClick}
      className={`relative p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
        isUnread
          ? "bg-white border-rose-100 shadow-sm hover:shadow-md"
          : "bg-white/70 border-pink-50 hover:bg-white hover:shadow-sm"
      }`}
    >
      {isUnread && (
        <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-rose-500" />
      )}

      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
          style={{ backgroundColor: letter.song.coverColor + "30" }}
        >
          <Music size={16} style={{ color: letter.song.coverColor }} strokeWidth={1.5} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-stone-400 truncate">
              {letter.song.title} · {letter.song.artist}
            </span>
          </div>

          <p className={`text-stone-700 line-clamp-2 leading-relaxed mb-2 ${getLetterFontClass(letter.fontStyle, "sm")}`}>
            {letter.message}
          </p>

          {(letter.recipientName || letter.recipientHint?.trim()) && (
            <div className="space-y-0.5 mb-2">
              {letter.recipientName && (
                <p className="text-xs text-stone-400 truncate">
                  To: <span className="text-stone-500">{letter.recipientName}</span>
                </p>
              )}
              {letter.recipientHint?.trim() && (
                <p className="text-xs text-stone-400 truncate italic">
                  For: <span className="text-stone-500">{letter.recipientHint.trim()}</span>
                </p>
              )}
            </div>
          )}

          <div className="flex items-center gap-3 text-xs text-stone-400">
            <div className="flex items-center gap-1">
              {letter.senderType === "anonymous" ? (
                <EyeOff size={11} />
              ) : (
                <Eye size={11} />
              )}
              <span>From: {senderLabel(letter)}</span>
            </div>

            <div className="flex items-center gap-1">
              <Clock size={11} />
              <RelativeTime value={letter.createdAt} fallback={letter.date} />
            </div>

            {variant === "public" && (
              <div className="flex items-center gap-1 ml-auto">
                <Heart size={11} className="text-rose-400" fill="#fb7185" />
                <span>{letter.reactions.heart}</span>
              </div>
            )}

            {variant === "sent" && letter.status && (
              <span
                className={`ml-auto px-2 py-0.5 rounded-full text-[10px] ${
                  letter.status === "read"
                    ? "bg-violet-50 text-violet-500"
                    : letter.status === "hidden"
                    ? "bg-red-50 text-red-400"
                    : "bg-stone-50 text-stone-400"
                }`}
              >
                {letter.status === "read" ? "Read" : letter.status === "hidden" ? "Hidden" : "Sent"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
