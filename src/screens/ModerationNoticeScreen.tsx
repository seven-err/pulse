import { useNavigate } from "react-router";
import { ShieldAlert, Edit3, ArrowLeft } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";

export function ModerationNoticeScreen() {
  const navigate = useNavigate();

  return (
    <AppLayout hideNav>
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center mb-5">
          <ShieldAlert size={36} className="text-amber-400" strokeWidth={1.5} />
        </div>

        <h2 className="text-stone-700 mb-2">Message not sent</h2>
        <p className="text-stone-500 text-sm mb-4">
          This message may not follow Pulse community rules.
        </p>

        <div className="w-full max-w-xs bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-6 text-left">
          <p className="text-amber-600 text-xs mb-2">Not allowed on Pulse:</p>
          <ul className="space-y-1.5">
            {[
              "Harassment or bullying",
              "Threats or intimidation",
              "Explicit or sexual content",
              "Personal attacks",
              "Spam or scam links",
            ].map(item => (
              <li key={item} className="flex items-center gap-2 text-amber-500 text-xs">
                <span className="w-1 h-1 rounded-full bg-amber-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button
            onClick={() => navigate(-1)}
            className="w-full py-3.5 rounded-full text-white text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            <Edit3 size={15} strokeWidth={1.5} />
            Edit Message
          </button>
          <button
            onClick={() => navigate("/home")}
            className="w-full py-3.5 rounded-full text-stone-600 text-sm bg-white border border-pink-100 hover:bg-pink-50 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <ArrowLeft size={15} strokeWidth={1.5} />
            Go Back
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
