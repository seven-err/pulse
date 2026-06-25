interface AdminStatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: "rose" | "violet" | "amber" | "emerald";
  onClick?: () => void;
}

const colorMap = {
  rose: "bg-rose-50 text-rose-500",
  violet: "bg-violet-50 text-violet-500",
  amber: "bg-amber-50 text-amber-500",
  emerald: "bg-emerald-50 text-emerald-500",
};

export function AdminStatCard({ label, value, icon, color, onClick }: AdminStatCardProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`bg-white rounded-2xl p-4 border border-pink-50 shadow-sm text-left w-full ${
        onClick ? "hover:border-violet-100 transition-colors active:scale-[0.98]" : ""
      }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
        {icon}
      </div>
      <p className="text-2xl text-stone-800 mb-0.5">{value}</p>
      <p className="text-xs text-stone-400">{label}</p>
    </Tag>
  );
}
