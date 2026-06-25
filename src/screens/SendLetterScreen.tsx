import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Search, ChevronRight } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { StepIndicator } from "../components/StepIndicator";
import { SongCard } from "../components/SongCard";
import { SafetyNotice } from "../components/SafetyNotice";
import { DepartmentPicker } from "../components/DepartmentPicker";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { DepartmentPickerSkeleton, SongListSkeleton } from "../components/skeletons";
import type { Department, Song } from "../types/pulse";
import { shouldUseLiveApi } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";
import {
  useDepartments,
  useSearchSongs,
  useTrendingSongs,
} from "../hooks/queries/usePulseQueries";
import { isUnknownDepartment } from "../constants/departments";
import { getLetterFontClass } from "../utils/letterFont";

const STEPS = ["Department", "Your Pulse", "Send"];
const FONT_STYLES = [
  { id: "classic", label: "Classic" },
  { id: "handwritten", label: "Handwritten" },
  { id: "elegant", label: "Elegant" },
  { id: "typewriter", label: "Typewriter" },
] as const;

type SendLetterRestoreState = {
  returnStep?: number;
  department?: Department | null;
  song?: Song | null;
  message?: string;
  fontStyle?: string;
  senderName?: string;
  recipientHint?: string;
  publishToWall?: boolean;
};

export function SendLetterScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { apiEnabled, apiReady } = usePulseApi();
  const [step, setStep] = useState(0);
  const [department, setDepartment] = useState<Department | null>(null);
  const [songSearch, setSongSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [song, setSong] = useState<Song | null>(null);
  const [message, setMessage] = useState("");
  const [fontStyle, setFontStyle] = useState("classic");
  const [senderName, setSenderName] = useState("");
  const [recipientHint, setRecipientHint] = useState("");
  const [publishToWall, setPublishToWall] = useState(false);

  const useLiveApi = shouldUseLiveApi(apiEnabled);

  const { data: departments = [], isPending: deptPending } = useDepartments();
  const isSearching = debouncedSearch.trim().length >= 1;
  const { data: trendingSongs = [], isPending: trendingPending } = useTrendingSongs(
    apiReady && !isSearching
  );
  const { data: searchResults = [], isPending: searchPending } = useSearchSongs(debouncedSearch);

  const songs = isSearching ? searchResults : trendingSongs;
  const songsLoading = !apiReady || (isSearching ? searchPending : trendingPending);
  const showTrending = !isSearching;
  const deptLoading = !apiReady || deptPending;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(songSearch), 300);
    return () => window.clearTimeout(timer);
  }, [songSearch]);

  const filteredSongs = useLiveApi
    ? songs
    : songs.filter(
        (s) =>
          s.title.toLowerCase().includes(songSearch.toLowerCase()) ||
          s.artist.toLowerCase().includes(songSearch.toLowerCase())
      );

  const unknownDept = department ? isUnknownDepartment(department.id) : false;

  useEffect(() => {
    const restore = location.state as SendLetterRestoreState | null;
    if (!restore?.returnStep) return;

    if (restore.department) setDepartment(restore.department);
    if (restore.song) {
      setSong(restore.song);
      setSongSearch(restore.song.title);
    }
    if (restore.message !== undefined) setMessage(restore.message);
    if (restore.fontStyle) setFontStyle(restore.fontStyle);
    if (restore.senderName !== undefined) setSenderName(restore.senderName);
    if (restore.recipientHint !== undefined) setRecipientHint(restore.recipientHint);
    if (restore.publishToWall !== undefined) setPublishToWall(restore.publishToWall);
    setStep(restore.returnStep);
    navigate("/send", { replace: true, state: null });
  }, [location.state, navigate]);

  const needsRecipientHint = unknownDept;
  const hasRecipientHint = recipientHint.trim().length >= 2;

  const canNext = [
    !!department,
    !!song && message.trim().length > 10 && (!needsRecipientHint || hasRecipientHint),
    true,
  ][step];

  const handleSend = () => {
    navigate("/send/preview", {
      state: {
        department,
        song,
        message,
        fontStyle,
        senderName: senderName.trim(),
        recipientHint: recipientHint.trim() || undefined,
        publishToWall,
      },
    });
  };

  const fontClass = getLetterFontClass(fontStyle, "sm");

  return (
    <AppLayout hideNav>
      <Header title="Send a Pulse" />
      <div className="px-5 pt-4 pb-28">
        <div className="mb-6">
          <StepIndicator steps={STEPS} currentStep={step} />
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-stone-700 mb-1">Which department?</h2>
              <p className="text-stone-400 text-sm">
                Pick their department, or choose Unknown if you're not sure.
              </p>
            </div>
            {deptLoading ? (
              <DepartmentPickerSkeleton />
            ) : (
              <DepartmentPicker
                departments={departments}
                selected={department}
                onSelect={setDepartment}
              />
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-stone-700 mb-1">Write your pulse</h2>
              <p className="text-stone-400 text-sm">
                Say what you feel and pick a song — all in one place.
              </p>
            </div>

            <div>
              <p className="text-xs text-stone-400 mb-2">Letter style</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {FONT_STYLES.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFontStyle(f.id)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all duration-200 ${
                      fontStyle === f.id
                        ? "bg-rose-500 text-white border-rose-500"
                        : "bg-white text-stone-500 border-pink-100 hover:border-rose-200"
                    } ${getLetterFontClass(f.id, "sm")}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="relative rounded-3xl overflow-hidden border border-pink-100 shadow-sm"
              style={{ background: "linear-gradient(135deg, #fff9fb, #fdf4ff)" }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "repeating-linear-gradient(transparent, transparent 27px, rgba(244,63,94,0.07) 27px, rgba(244,63,94,0.07) 28px)",
                }}
              />
              <div className="relative px-5 pt-5 pb-2 space-y-2">
                {department && (
                  <p className="text-rose-300 text-xs tracking-wide uppercase">
                    To: {department.name}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <label className="text-rose-300 text-xs tracking-wide uppercase shrink-0">
                    For:
                  </label>
                  <input
                    value={recipientHint}
                    onChange={(e) => setRecipientHint(e.target.value.slice(0, 80))}
                    placeholder="Nickname or description…"
                    className="flex-1 px-2 py-1 rounded-lg bg-white/70 border border-pink-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-rose-100 text-xs"
                  />
                </div>
                {unknownDept && (
                  <p className="text-stone-300 text-[10px]">
                    Required when department is Unknown — helps them recognize your pulse.
                  </p>
                )}
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write what you want them to feel…"
                className={`relative w-full p-5 bg-transparent outline-none text-stone-700 resize-none text-sm leading-7 placeholder-stone-300 ${fontClass}`}
                rows={6}
                maxLength={500}
              />
              <div className="px-5 pb-3 flex justify-between items-center">
                <span className="text-xs text-stone-300">{message.length}/500</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-stone-400 mb-2 block">From</label>
              <input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value.slice(0, 40))}
                placeholder="Anonymous"
                className="w-full px-4 py-3 rounded-2xl bg-pink-50/50 border border-pink-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-200 transition-all text-sm"
              />
              <p className="text-stone-300 text-[10px] mt-1.5">Leave blank to stay anonymous.</p>
            </div>

            <div>
              <p className="text-xs text-stone-400 mb-2">Choose a song</p>
              <div className="relative mb-3">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-300"
                  strokeWidth={1.5}
                />
                <input
                  value={songSearch}
                  onChange={(e) => setSongSearch(e.target.value)}
                  placeholder="Search by song or artist…"
                  className="w-full pl-9 pr-4 py-3 rounded-2xl bg-pink-50/50 border border-pink-100 text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-rose-100 focus:border-rose-200 transition-all text-sm"
                />
              </div>
              {song && (
                <div className="mb-2">
                  <p className="text-xs text-rose-500 mb-2">Selected</p>
                  <SongCard song={song} selected showPlay compact />
                </div>
              )}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {songsLoading ? (
                  <SongListSkeleton count={4} />
                ) : (
                  <>
                    {showTrending && filteredSongs.length > 0 && (
                      <p className="text-stone-400 text-xs py-1 text-center">
                        Trending on Apple Music · PH & US
                      </p>
                    )}
                    {!showTrending && songSearch.trim().length >= 1 && filteredSongs.length === 0 && (
                      <p className="text-stone-400 text-xs py-2 text-center">
                        No songs found — try another search.
                      </p>
                    )}
                    {showTrending && filteredSongs.length === 0 && (
                      <p className="text-stone-400 text-xs py-2 text-center">
                        Trending songs unavailable — type to search.
                      </p>
                    )}
                    {filteredSongs.map((s) => (
                      <SongCard
                        key={s.id}
                        song={s}
                        selected={song?.id === s.id}
                        onClick={() => setSong(s)}
                        compact
                        showPlay
                      />
                    ))}
                  </>
                )}
              </div>
            </div>

            <SafetyNotice />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-stone-700 mb-1">Ready to send?</h2>
              <p className="text-stone-400 text-sm">Review your pulse before sending.</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-pink-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-stone-400">To:</span>
                <span className="text-stone-700">{department?.name}</span>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <span className="text-stone-400 shrink-0">For:</span>
                <span
                  className={`${recipientHint.trim() ? "text-stone-600 italic" : "text-stone-300"}`}
                >
                  {recipientHint.trim() || "Nickname or description (optional)"}
                </span>
              </div>
              {song && <SongCard song={song} compact />}
              <div className="p-3 rounded-xl bg-pink-50/50 border border-pink-100">
                <p className={`text-stone-600 line-clamp-4 leading-relaxed ${fontClass}`}>
                  {message}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-stone-400">From:</span>
                <span className="text-stone-700">{senderName.trim() || "Anonymous"}</span>
              </div>
            </div>

            <div
              className={`rounded-2xl border transition-all ${
                publishToWall ? "bg-violet-50 border-violet-200" : "bg-white border-pink-100"
              }`}
            >
              <button
                type="button"
                onClick={() => setPublishToWall((v) => !v)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-stone-700 text-sm font-medium">Share on Pulse Wall</p>
                    <p className="text-stone-400 text-xs mt-0.5">
                      {publishToWall
                        ? "This pulse will appear on the public wall for everyone at your school."
                        : "Off by default — only your department inbox will receive it."}
                    </p>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full relative flex-shrink-0 transition-colors ${
                      publishToWall ? "bg-violet-500" : "bg-stone-200"
                    }`}
                  >
                    <div
                      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all ${
                        publishToWall ? "left-5" : "left-0.5"
                      }`}
                    />
                  </div>
                </div>
              </button>
            </div>

            <SafetyNotice />
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
        <div className="w-full max-w-md md:max-w-lg px-5 py-4 bg-white/95 backdrop-blur-xl border-t border-pink-50 pointer-events-auto">
          {step === 1 && !canNext && (
            <p className="text-stone-400 text-xs text-center mb-2">
              {needsRecipientHint && !hasRecipientHint
                ? "Add a nickname or description for Unknown department."
                : "Write your message and pick a song to continue."}
            </p>
          )}
          <div className="flex gap-3">
            {step > 0 && (
              <SecondaryButton onClick={() => setStep((s) => s - 1)} className="flex-1">
                Back
              </SecondaryButton>
            )}
            {step < 2 ? (
              <PrimaryButton
                onClick={() => setStep((s) => s + 1)}
                disabled={!canNext}
                className="flex-1"
                icon={<ChevronRight size={16} />}
              >
                Next
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={handleSend} disabled={!canNext} className="flex-1">
                Preview & Send
              </PrimaryButton>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
