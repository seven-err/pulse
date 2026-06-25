import { useLocation, useNavigate } from "react-router";
import { Heart, Send, Home, Mail } from "lucide-react";
import { motion } from "motion/react";
import { AppLayout } from "../layouts/AppLayout";

export function SendSuccessScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as {
    department?: { name: string };
    song?: { title: string; artist: string };
    recipientHint?: string;
    publishToWall?: boolean;
  } | null;

  return (
    <AppLayout hideNav>
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">

        {/* Success animation */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative mb-6"
        >
          <div className="w-24 h-24 rounded-full flex items-center justify-center shadow-lg"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}>
            <Heart size={40} className="text-white" fill="white" />
          </div>

          {/* Floating hearts */}
          {["-top-3 -right-2", "-top-1 -left-4", "top-2 -right-5"].map((pos, i) => (
            <motion.div
              key={i}
              className={`absolute ${pos} text-rose-300`}
              initial={{ opacity: 0, scale: 0, y: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.5], y: [-20, -40] }}
              transition={{ duration: 1.5, delay: 0.3 + i * 0.2, repeat: Infinity, repeatDelay: 2 }}
            >
              ♥
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-2 mb-8"
        >
          <h1 className="text-stone-800" style={{ fontWeight: 300 }}>Your Pulse was sent.</h1>

          {state?.department && (
            <p className="text-stone-500 text-sm">
              To: <span className="text-rose-500 font-medium">{state.department.name}</span>
            </p>
          )}
          {state?.recipientHint?.trim() && (
            <p className="text-stone-500 text-sm">
              For: <span className="text-stone-600 italic">{state.recipientHint.trim()}</span>
            </p>
          )}
          {state?.song && (
            <p className="text-stone-400 text-sm">
              Song: <span className="text-stone-600">{state.song.title}</span> · {state.song.artist}
            </p>
          )}

          <p className="text-stone-300 text-xs mt-3 leading-relaxed max-w-xs mx-auto">
            {state?.publishToWall
              ? "Your pulse was shared on the Pulse Wall and sent to the department inbox."
              : "Your pulse was sent to the department inbox. To see it there, set the same department in Profile."}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col gap-3 w-full max-w-xs"
        >
          <button
            onClick={() => navigate("/send")}
            className="w-full py-3.5 rounded-full text-white text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            <Send size={15} strokeWidth={1.5} />
            Send Another
          </button>
          <button
            onClick={() => navigate("/home")}
            className="w-full py-3.5 rounded-full text-stone-600 text-sm bg-white border border-pink-100 hover:bg-pink-50 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Home size={15} strokeWidth={1.5} />
            Go Home
          </button>
          <button
            onClick={() => navigate("/sent")}
            className="w-full py-3 rounded-full text-stone-400 text-sm flex items-center justify-center gap-2 hover:text-stone-600 transition-colors"
          >
            <Mail size={15} strokeWidth={1.5} />
            View Sent Letters
          </button>
        </motion.div>
      </div>
    </AppLayout>
  );
}
