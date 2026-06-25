import { useNavigate } from "react-router";
import { Mail } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { LetterCard } from "../components/LetterCard";
import { EmptyState } from "../components/EmptyState";
import { LetterCardSkeleton } from "../components/skeletons";
import { usePulseApi } from "../context/PulseProvider";
import { useSentLetters } from "../hooks/queries/usePulseQueries";

export function SentLettersScreen() {
  const navigate = useNavigate();
  const { apiReady } = usePulseApi();
  const { data, isPending } = useSentLetters();
  const letters = data?.letters ?? [];
  const loading = !apiReady || isPending;

  return (
    <AppLayout>
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-4">
        <h1 className="text-stone-800" style={{ fontWeight: 300 }}>
          Sent Letters
        </h1>
        <p className="text-stone-400 text-sm mt-0.5">Pulses you've sent</p>
      </div>

      <div className="px-5 py-4 space-y-3">
        {loading ? (
          <LetterCardSkeleton count={4} />
        ) : letters.length === 0 ? (
          <EmptyState
            icon={<Mail size={28} strokeWidth={1} />}
            title="No sent letters"
            description="When you send a pulse to someone, it will appear here."
            action={
              <button
                onClick={() => navigate("/send")}
                className="px-5 py-2.5 rounded-full text-white text-sm"
                style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
              >
                Send Your First Pulse
              </button>
            }
          />
        ) : (
          letters.map((letter) => (
            <LetterCard
              key={letter.id}
              letter={letter}
              variant="sent"
              onClick={() => navigate(`/letter/${letter.id}`)}
            />
          ))
        )}
      </div>
    </AppLayout>
  );
}
