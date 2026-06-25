import { Music, Pause, Play } from "lucide-react";
import type { Song } from "../data/mockData";
import { useSongPreview } from "../hooks/useSongPreview";

interface SongCardProps {
  song: Song;
  selected?: boolean;
  onClick?: () => void;
  showPlay?: boolean;
  compact?: boolean;
}

export function SongCard({ song, selected, onClick, showPlay = false, compact = false }: SongCardProps) {
  const { playing, canPlay, toggle } = useSongPreview(song.previewUrl);

  const playButton = showPlay && canPlay && (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pause preview" : "Play preview"}
      className={`rounded-full bg-rose-500 flex items-center justify-center flex-shrink-0 hover:bg-rose-600 transition-colors ${
        compact ? "w-8 h-8" : "w-10 h-10 shadow-sm shadow-rose-200"
      }`}
    >
      {playing ? (
        <Pause size={compact ? 14 : 16} className="text-white" fill="white" />
      ) : (
        <Play size={compact ? 14 : 16} className="text-white ml-0.5" fill="white" />
      )}
    </button>
  );

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 ${
          onClick ? "cursor-pointer" : ""
        } ${
          selected
            ? "bg-rose-50 ring-1 ring-rose-200"
            : onClick
            ? "bg-white hover:bg-pink-50 shadow-sm border border-pink-100"
            : "bg-white/60"
        }`}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: song.coverColor + "40" }}
        >
          <Music size={18} style={{ color: song.coverColor }} strokeWidth={1.5} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-stone-800 truncate text-sm">{song.title}</p>
          <p className="text-stone-400 truncate" style={{ fontSize: '12px' }}>{song.artist}</p>
        </div>
        {playButton}
        {selected && (
          <div className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />
        )}
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-2xl transition-all duration-200 ${
        onClick ? "cursor-pointer" : ""
      } ${
        selected
          ? "bg-rose-50 ring-1 ring-rose-300 shadow-sm"
          : onClick
          ? "bg-white hover:bg-pink-50 shadow-sm border border-pink-100"
          : "bg-white/80 shadow-sm border border-pink-100"
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm"
          style={{ backgroundColor: song.coverColor + "30" }}
        >
          <Music size={24} style={{ color: song.coverColor }} strokeWidth={1.5} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-stone-800 truncate">{song.title}</p>
          <p className="text-stone-500 truncate text-sm">{song.artist}</p>
          <p className="text-stone-400 text-xs mt-0.5">{song.album} · {song.duration}</p>
        </div>
        {playButton}
        {selected && !showPlay && (
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0" />
        )}
      </div>
    </div>
  );
}
