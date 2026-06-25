import { useNavigate } from "react-router";
import { Music, Send, Lock, Building2 } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";

const steps = [
  {
    icon: <Lock size={22} strokeWidth={1.5} />,
    color: "text-violet-500",
    bg: "bg-violet-50",
    title: "Enter with your school code",
    desc: "Pulse is only available within your school. Access it via your school's QR code or link — no account needed.",
  },
  {
    icon: <Building2 size={22} strokeWidth={1.5} />,
    color: "text-violet-500",
    bg: "bg-violet-50",
    title: "Pick a department",
    desc: "Send an anonymous pulse to a CRMC college — CCS, CTE, CCJE, Psychology, NCJCBE, or High School.",
  },
  {
    icon: <Music size={22} strokeWidth={1.5} />,
    color: "text-rose-500",
    bg: "bg-rose-50",
    title: "Choose a song",
    desc: "Find the perfect song that expresses what you want to say. Search by title or artist.",
  },
  {
    icon: <Send size={22} strokeWidth={1.5} />,
    color: "text-pink-500",
    bg: "bg-pink-50",
    title: "Write and send anonymously",
    desc: "Write a heartfelt message and optionally sign with a preferred name — or leave it as Anonymous.",
  },
];

export function HowItWorksScreen() {
  const navigate = useNavigate();

  return (
    <AppLayout hideNav>
      <Header title="How it works" />
      <div className="px-5 pt-4 pb-8 space-y-6">
        <p className="text-stone-400 text-sm text-center">
          Pulse lets students send anonymous song letters to departments at their school — safely and privately.
        </p>

        <div className="space-y-4">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-4 p-4 bg-white rounded-2xl border border-pink-50 shadow-sm">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${step.bg} ${step.color}`}>
                {step.icon}
              </div>
              <div>
                <p className="text-stone-700 text-sm mb-1">{step.title}</p>
                <p className="text-stone-400 text-xs leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-violet-50 border border-violet-100">
          <p className="text-violet-600 text-sm mb-1">Safe by design</p>
          <p className="text-violet-400 text-xs leading-relaxed">
            Every message is moderated. You can report any pulse. Harassment and inappropriate content are not allowed.
          </p>
        </div>

        <button
          onClick={() => navigate("/school-access")}
          className="w-full py-3.5 rounded-full text-white text-sm transition-all active:scale-95"
          style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)", boxShadow: "0 4px 15px rgba(244,63,94,0.3)" }}
        >
          Get Started
        </button>
      </div>
    </AppLayout>
  );
}
