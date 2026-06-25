import { Shield } from "lucide-react";

interface SafetyNoticeProps {
  message?: string;
  className?: string;
}

export function SafetyNotice({
  message = "Messages are moderated to keep Pulse safe.",
  className = "",
}: SafetyNoticeProps) {
  return (
    <div
      className={`flex items-start gap-2.5 px-3.5 py-3 bg-violet-50 rounded-xl border border-violet-100 ${className}`}
    >
      <Shield size={14} className="text-violet-400 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
      <p className="text-violet-500 text-xs leading-relaxed">{message}</p>
    </div>
  );
}
