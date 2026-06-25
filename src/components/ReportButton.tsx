import { Flag } from "lucide-react";
import { useNavigate } from "react-router";

interface ReportButtonProps {
  letterId: string;
  compact?: boolean;
}

export function ReportButton({ letterId, compact = false }: ReportButtonProps) {
  const navigate = useNavigate();

  const handleReport = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/report/${letterId}`);
  };

  if (compact) {
    return (
      <button
        onClick={handleReport}
        className="flex items-center gap-1 text-stone-400 hover:text-red-400 transition-colors"
      >
        <Flag size={13} strokeWidth={1.5} />
        <span style={{ fontSize: '11px' }}>Report</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleReport}
      className="flex items-center gap-2 px-3 py-2 rounded-xl text-stone-400 hover:text-red-400 hover:bg-red-50 transition-all duration-200"
    >
      <Flag size={15} strokeWidth={1.5} />
      <span className="text-sm">Report</span>
    </button>
  );
}
