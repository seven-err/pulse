import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
}

export function PrimaryButton({
  children,
  loading = false,
  fullWidth = true,
  icon,
  className = "",
  disabled,
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`${fullWidth ? "w-full" : ""} py-3.5 px-6 rounded-full text-white text-sm flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 disabled:opacity-60 hover:opacity-90 ${className}`}
      style={{
        background: "linear-gradient(135deg, #f43f5e, #a855f7)",
        boxShadow: "0 4px 15px rgba(244,63,94,0.3)",
      }}
    >
      {loading ? (
        <>
          <Loader2 size={16} className="animate-spin" />
          {children}
        </>
      ) : (
        <>
          {children}
          {icon}
        </>
      )}
    </button>
  );
}
