import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Music } from "lucide-react";
import type { Letter } from "../types/pulse";
import { usePulseApi } from "../context/PulseProvider";
import { useWall } from "../hooks/queries/usePulseQueries";
import { getLetterFontClass } from "../utils/letterFont";
import { FloatingLettersSkeleton } from "./skeletons";

const SLOT_COUNT = 6;
const ROTATE_MS = 3000;
const STAGGER_MS = ROTATE_MS / SLOT_COUNT;
const FADE_MS = 1000;

const FLOAT_CONFIG = [
  { left: "1%", top: "2%", delay: 0, duration: 5.5, rotate: -5 },
  { left: "49%", top: "0%", delay: 0.4, duration: 6.2, rotate: 4 },
  { left: "22%", top: "34%", delay: 0.8, duration: 5.8, rotate: -3 },
  { left: "62%", top: "30%", delay: 0.2, duration: 6.5, rotate: 6 },
  { left: "3%", top: "52%", delay: 1.2, duration: 5.2, rotate: -4 },
  { left: "47%", top: "54%", delay: 0.6, duration: 6.0, rotate: 3 },
] as const;

type SlotConfig = (typeof FLOAT_CONFIG)[number];

const FloatingLetterSlot = memo(function FloatingLetterSlot({
  letter,
  cfg,
}: {
  letter: Letter;
  cfg: SlotConfig;
}) {
  const [shown, setShown] = useState(letter);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (letter.id === shown.id) return;
    setVisible(false);
    const timer = window.setTimeout(() => {
      setShown(letter);
      setVisible(true);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [letter, shown.id]);

  return (
    <div
      className="absolute w-[47%] pointer-events-none floating-letter-slot"
      style={{
        left: cfg.left,
        top: cfg.top,
        rotate: `${cfg.rotate}deg`,
        ["--float-duration" as string]: `${cfg.duration}s`,
        ["--float-delay" as string]: `${cfg.delay}s`,
      }}
    >
      <div
        className={`floating-letter-card text-left p-3 rounded-xl bg-white border border-pink-100/80 shadow-sm ${visible ? "" : "is-hidden"}`}
      >
        <div className="floating-letter-drift">
          <div className="flex items-center gap-2 mb-1.5">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: shown.song.coverColor + "30" }}
            >
              <Music size={12} style={{ color: shown.song.coverColor }} strokeWidth={1.5} />
            </div>
            <span className="text-[10px] text-stone-400 truncate">{shown.song.title}</span>
          </div>
          <p
            className={`text-stone-600 line-clamp-3 leading-snug ${getLetterFontClass(shown.fontStyle, "sm")}`}
            style={{ fontSize: "12px" }}
          >
            {shown.message}
          </p>
        </div>
      </div>
    </div>
  );
});

export function FloatingLetters() {
  const navigate = useNavigate();
  const { apiReady } = usePulseApi();
  const { data, isPending } = useWall("recent");
  const letters = data?.posts ?? [];
  const [slotIndices, setSlotIndices] = useState<number[]>([]);
  const slotCursor = useRef(0);
  const letterCount = useRef(0);

  useEffect(() => {
    letterCount.current = letters.length;
    if (letters.length === 0) {
      setSlotIndices([]);
      return;
    }
    setSlotIndices(Array.from({ length: SLOT_COUNT }, (_, i) => i % letters.length));
    slotCursor.current = 0;
  }, [letters]);

  useEffect(() => {
    if (letters.length === 0) return;

    const id = window.setInterval(() => {
      const slot = slotCursor.current;
      const count = letterCount.current;
      if (count === 0) return;

      setSlotIndices((prev) => {
        const next = [...prev];
        next[slot] = (next[slot] + 1) % count;
        return next;
      });
      slotCursor.current = (slot + 1) % SLOT_COUNT;
    }, STAGGER_MS);

    return () => window.clearInterval(id);
  }, [letters.length]);

  if (!apiReady || isPending) {
    return (
      <div className="relative mb-6">
        <FloatingLettersSkeleton />
      </div>
    );
  }

  return (
    <div className="relative mb-6">
      <button
        type="button"
        onClick={() => navigate("/wall")}
        className="relative block w-full rounded-2xl border border-pink-50 bg-gradient-to-br from-rose-50/40 via-white to-violet-50/40 overflow-hidden shadow-sm text-left"
        style={{ height: 300 }}
        aria-label="View pulse wall"
      >
        {letters.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <p className="text-stone-400 text-sm">No letters yet today.</p>
            <span
              role="link"
              onClick={(e) => {
                e.stopPropagation();
                navigate("/send");
              }}
              className="mt-2 text-rose-500 text-xs hover:text-rose-600 transition-colors"
            >
              Send the first pulse →
            </span>
          </div>
        ) : (
          slotIndices.map((letterIdx, i) => (
            <FloatingLetterSlot key={i} letter={letters[letterIdx]} cfg={FLOAT_CONFIG[i]} />
          ))
        )}
      </button>
    </div>
  );
}
