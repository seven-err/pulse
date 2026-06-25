import { useNavigate } from "react-router";
import { Music, Home } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";

export function NotFoundScreen() {
  const navigate = useNavigate();

  return (
    <AppLayout hideNav>
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
          style={{ background: "linear-gradient(135deg, rgba(244,63,94,0.1), rgba(168,85,247,0.1))" }}>
          <Music size={36} className="text-rose-300" strokeWidth={1} />
        </div>

        <p className="text-rose-400 text-4xl mb-3" style={{ fontWeight: 300 }}>404</p>
        <h2 className="text-stone-600 mb-2">Lost in the music</h2>
        <p className="text-stone-400 text-sm max-w-xs leading-relaxed mb-8">
          This page doesn't exist on Pulse. Maybe the song ended too soon.
        </p>

        <button
          onClick={() => navigate("/home")}
          className="px-6 py-3.5 rounded-full text-white text-sm flex items-center gap-2 transition-all active:scale-95"
          style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
        >
          <Home size={15} strokeWidth={1.5} />
          Back to Home
        </button>
      </div>
    </AppLayout>
  );
}
