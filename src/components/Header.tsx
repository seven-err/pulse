import { ArrowLeft, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router";

interface HeaderProps {
  title?: string;
  onBack?: () => void;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export function Header({ title, onBack, showBack = true, rightAction }: HeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-4 py-3 flex items-center gap-3">
      {showBack && (
        <button
          onClick={handleBack}
          className="w-9 h-9 rounded-full flex items-center justify-center text-stone-600 hover:bg-pink-50 transition-colors"
        >
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>
      )}
      {title && (
        <h2 className="flex-1 text-stone-800 truncate">{title}</h2>
      )}
      {rightAction || (
        <div className="w-9 h-9" />
      )}
    </div>
  );
}
