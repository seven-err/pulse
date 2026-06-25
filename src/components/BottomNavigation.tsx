import { Home, Send, Inbox, Globe, User } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useUnreadCount } from "../hooks/useUnreadCount";

const navItems = [
  { icon: Home, label: "Home", path: "/home" },
  { icon: Send, label: "Send", path: "/send" },
  { icon: Inbox, label: "Inbox", path: "/inbox" },
  { icon: Globe, label: "Wall", path: "/wall" },
  { icon: User, label: "Profile", path: "/profile" },
];

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const unreadCount = useUnreadCount();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <nav className="pointer-events-auto w-full max-w-md mx-auto bg-white/90 backdrop-blur-xl border-t border-pink-100 px-2 pb-safe">
        <div className="flex items-center justify-around py-2">
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path || location.pathname.startsWith(path + "/");
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-200 ${
                  active
                    ? "text-rose-500"
                    : "text-stone-400 hover:text-stone-600"
                }`}
              >
                <div className={`relative ${active ? "scale-110" : ""} transition-transform duration-200`}>
                  <Icon size={22} strokeWidth={active ? 2 : 1.5} />
                  {path === "/inbox" && unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-0.5 rounded-full bg-rose-500 text-white text-[9px] font-medium flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                  {active && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-rose-500" />
                  )}
                </div>
                <span className={`text-[10px] font-medium leading-none ${active ? "text-rose-500" : "text-stone-400"}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
