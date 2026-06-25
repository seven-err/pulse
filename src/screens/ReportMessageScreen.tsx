import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { Flag, CheckCircle } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { PrimaryButton } from "../components/PrimaryButton";
import { reportLetter } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";

const REASONS = [
  "Bullying or harassment",
  "Inappropriate content",
  "Spam",
  "Impersonation",
  "Other",
];

export function ReportMessageScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { apiEnabled } = usePulseApi();
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason || !id) return;
    if (apiEnabled) {
      setSubmitting(true);
      try {
        await reportLetter(id, reason, description);
        setSubmitted(true);
      } catch {
        setSubmitting(false);
      }
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <AppLayout hideNav>
        <Header showBack={false} />
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mb-4">
            <CheckCircle size={32} className="text-violet-500" strokeWidth={1.5} />
          </div>
          <h2 className="text-stone-700 mb-2">Report submitted</h2>
          <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
            Thank you for keeping Pulse safe. We'll review this message and take action if needed.
          </p>
          <button
            onClick={() => navigate(-2)}
            className="mt-8 px-6 py-3 rounded-full text-white text-sm"
            style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
          >
            Back to Inbox
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout hideNav>
      <Header title="Report Message" />
      <div className="px-5 pt-4 pb-8 space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-red-50 border border-red-100">
          <Flag size={16} className="text-red-400 flex-shrink-0" strokeWidth={1.5} />
          <p className="text-red-500 text-sm">
            You're reporting this message. It will be reviewed to help keep Pulse safe for everyone.
          </p>
        </div>

        <div>
          <p className="text-stone-600 text-sm mb-3">What's wrong with this message?</p>
          <div className="space-y-2">
            {REASONS.map(r => (
              <button
                key={r}
                onClick={() => setReason(r)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all duration-200 ${
                  reason === r
                    ? "bg-rose-50 border-rose-200"
                    : "bg-white border-pink-50 hover:border-pink-100"
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all ${
                  reason === r ? "border-rose-500 bg-rose-500" : "border-stone-200"
                }`}>
                  {reason === r && <div className="w-full h-full rounded-full bg-white scale-50" />}
                </div>
                <span className="text-stone-700 text-sm">{r}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-stone-400 text-xs mb-2">Additional details (optional)</p>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Tell us more about what happened…"
            className="w-full px-4 py-3 rounded-2xl bg-pink-50/50 border border-pink-100 text-stone-700 placeholder-stone-300 text-sm outline-none focus:ring-2 focus:ring-rose-100 resize-none"
            rows={4}
            maxLength={300}
          />
        </div>

        <PrimaryButton onClick={handleSubmit} disabled={!reason || submitting} loading={submitting}>
          Submit Report
        </PrimaryButton>

        <p className="text-center text-xs text-stone-300 leading-relaxed">
          Harassment, bullying, threats, explicit content, and personal attacks are not allowed on Pulse.
        </p>
      </div>
    </AppLayout>
  );
}
