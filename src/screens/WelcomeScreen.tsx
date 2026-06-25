import { useNavigate } from "react-router";
import { Music, Heart, QrCode } from "lucide-react";
import { motion } from "motion/react";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";

export function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10 overflow-hidden relative"
      style={{ background: "linear-gradient(135deg, #fdf2f8 0%, #faf5ff 50%, #ede9fe 100%)" }}
    >
      {/* Atmospheric glows */}
      <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(251,207,232,0.5) 0%, transparent 70%)" }} />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(196,181,253,0.4) 0%, transparent 70%)" }} />

      {/* Architectural grid */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "linear-gradient(to right, rgba(244,63,94,0.04) 1px, transparent 1px)", backgroundSize: "4rem 100%" }} />

      {/* Corner markers */}
      <div className="absolute top-6 left-6 w-1 h-1 rounded-full bg-pink-200" />
      <div className="absolute top-6 right-6 w-1 h-1 rounded-full bg-pink-200" />
      <div className="absolute bottom-6 left-6 w-1 h-1 rounded-full bg-purple-200" />
      <div className="absolute bottom-6 right-6 w-1 h-1 rounded-full bg-purple-200" />

      {/* Premium card wrapper */}
      <div className="relative z-10 w-full max-w-sm mx-auto p-[1px] rounded-[2.5rem]"
        style={{ background: "linear-gradient(to bottom, #fecdd3, rgba(253,242,248,0.5), rgba(237,233,254,0.2))" }}>
        <div className="w-full bg-white rounded-[calc(2.5rem-1px)] flex flex-col items-center py-10 px-6 relative overflow-hidden shadow-[0_41.8px_33.4px_rgba(0,0,0,0.05),0_100px_80px_rgba(0,0,0,0.08)]">

          {/* Inner glows */}
          <div className="absolute -top-20 -left-20 w-48 h-48 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle, rgba(251,207,232,0.3) 0%, transparent 70%)" }} />
          <div className="absolute -bottom-20 -right-20 w-48 h-48 rounded-full pointer-events-none"
            style={{ background: "radial-gradient(circle, rgba(196,181,253,0.25) 0%, transparent 70%)" }} />

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative z-10 mt-6 w-20 h-20 rounded-[1.5rem] flex items-center justify-center shadow-lg"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            <div className="flex items-center justify-center">
              <Music size={32} className="text-white" strokeWidth={1.5} />
            </div>
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative z-10 mt-5 text-center"
          >
            <h1 className="text-stone-900" style={{ fontSize: '2rem', fontWeight: 300, lineHeight: 1.1 }}>
              Pulse
            </h1>
            <p className="text-stone-400 mt-2 text-sm leading-relaxed max-w-[220px] mx-auto">
              Send a song. Leave a message. Feel the pulse.
            </p>
          </motion.div>

          {/* Animated SVG node diagram */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative z-10 w-full mt-6"
            style={{ aspectRatio: "3/2" }}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid meet">
              {/* Base lines */}
              <g stroke="#fecdd3" strokeWidth="1.5" fill="none" strokeLinecap="round">
                <path d="M 55 80 L 100 100 C 130 100, 140 100, 150 100" />
                <path d="M 55 120 L 100 100 C 130 100, 140 100, 150 100" />
                <path d="M 245 80 L 200 100 C 170 100, 160 100, 150 100" />
                <path d="M 245 120 L 200 100 C 170 100, 160 100, 150 100" />
                <path d="M 100 160 C 100 135, 150 130, 150 100" />
                <path d="M 200 160 C 200 135, 150 130, 150 100" />
              </g>
              {/* Animated flow lines */}
              <g stroke="#f43f5e" strokeWidth="1.5" fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 4px rgba(244,63,94,0.4))" }}>
                <path d="M 55 80 L 100 100 C 130 100, 140 100, 150 100" strokeDasharray="8 200" strokeDashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-200" dur="2.5s" begin="0s" repeatCount="indefinite" />
                </path>
                <path d="M 55 120 L 100 100 C 130 100, 140 100, 150 100" strokeDasharray="8 200" strokeDashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-200" dur="3s" begin="0.8s" repeatCount="indefinite" />
                </path>
                <path d="M 245 80 L 200 100 C 170 100, 160 100, 150 100" strokeDasharray="8 200" strokeDashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-200" dur="2.8s" begin="0.4s" repeatCount="indefinite" />
                </path>
                <path d="M 245 120 L 200 100 C 170 100, 160 100, 150 100" strokeDasharray="8 200" strokeDashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-200" dur="3.2s" begin="1.2s" repeatCount="indefinite" />
                </path>
                <path d="M 100 160 C 100 135, 150 130, 150 100" strokeDasharray="8 200" strokeDashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-200" dur="2.2s" begin="0.2s" repeatCount="indefinite" />
                </path>
                <path d="M 200 160 C 200 135, 150 130, 150 100" strokeDasharray="8 200" strokeDashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-200" dur="2.6s" begin="1.6s" repeatCount="indefinite" />
                </path>
              </g>
            </svg>

            {/* Peripheral nodes */}
            {[
              { label: "🎵", x: "18%", y: "40%", color: "#fda4af" },
              { label: "💌", x: "18%", y: "60%", color: "#c4b5fd" },
              { label: "🎸", x: "82%", y: "40%", color: "#fda4af" },
              { label: "✨", x: "82%", y: "60%", color: "#c4b5fd" },
              { label: "🎶", x: "33%", y: "80%", color: "#fde68a" },
              { label: "💜", x: "67%", y: "80%", color: "#d8b4fe" },
            ].map((node, i) => (
              <div
                key={i}
                className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white flex items-center justify-center text-sm shadow-sm border border-pink-100"
                style={{ left: node.x, top: node.y }}
              >
                {node.label}
              </div>
            ))}

            {/* Center node */}
            <div className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full p-0.5 shadow-md"
              style={{ left: "50%", top: "50%", background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}>
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <Heart size={18} className="text-rose-500" fill="#f43f5e" />
              </div>
            </div>

            {/* Pulse rings */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 300 200">
              <circle cx="150" cy="100" r="20" fill="none" stroke="rgba(244,63,94,0.2)" strokeWidth="1">
                <animate attributeName="r" values="20;70" dur="3s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0" dur="3s" repeatCount="indefinite" />
              </circle>
              <circle cx="150" cy="100" r="20" fill="none" stroke="rgba(168,85,247,0.15)" strokeWidth="1">
                <animate attributeName="r" values="20;70" dur="3s" begin="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.5;0" dur="3s" begin="1.5s" repeatCount="indefinite" />
              </circle>
            </svg>
          </motion.div>

          <hr className="w-full border-pink-50 mt-6 relative z-10" />

          {/* School tag */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="relative z-10 flex items-center gap-2 mt-5 text-sm text-stone-400"
          >
            <div className="flex -space-x-2">
              {["#fda4af", "#c4b5fd", "#6ee7b7"].map((c, i) => (
                <div key={i} className="w-6 h-6 rounded-full border-2 border-white" style={{ backgroundColor: c }} />
              ))}
            </div>
            <span>312 students connected</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="relative z-10 text-stone-400 text-xs text-center mt-3 max-w-[200px] leading-relaxed"
          >
            Anonymous song letters, just for your school community.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="relative z-10 mt-6 flex flex-col gap-3 w-full"
          >
            <PrimaryButton onClick={() => navigate("/school-access")}>
              Enter Pulse
            </PrimaryButton>
            <SecondaryButton onClick={() => navigate("/how-it-works")}>
              How it works
            </SecondaryButton>
          </motion.div>

          {/* QR note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
            className="relative z-10 mt-4 flex items-center gap-1.5 text-xs text-stone-300"
          >
            <QrCode size={12} />
            <span>Access via your school QR code</span>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
