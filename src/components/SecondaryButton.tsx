import type { ButtonHTMLAttributes, ReactNode } from "react";

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  fullWidth?: boolean;
  icon?: ReactNode;
}

export function SecondaryButton({
  children,
  fullWidth = true,
  icon,
  className = "",
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      {...props}
      className={`${fullWidth ? "w-full" : ""} py-3.5 px-6 rounded-full text-stone-600 text-sm bg-white/80 backdrop-blur-sm border border-pink-100 flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 hover:bg-pink-50 shadow-sm ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}
