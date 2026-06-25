import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Inbox } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { LetterCard } from "../components/LetterCard";
import { EmptyState } from "../components/EmptyState";
import { LetterCardSkeleton } from "../components/skeletons";
import { usePulseApi } from "../context/PulseProvider";
import { useInbox } from "../hooks/queries/usePulseQueries";

const TABS = ["All", "Unread"];

export function InboxScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { apiReady } = usePulseApi();
  const [activeTab, setActiveTab] = useState(() => {
    const tab = searchParams.get("tab");
    return tab && TABS.includes(tab) ? tab : "All";
  });

  const filter = activeTab.toLowerCase();
  const { data, isPending } = useInbox(filter);
  const letters = data?.letters ?? [];
  const needsDepartment = data?.needsDepartment ?? false;
  const loading = !apiReady || isPending;

  const filtered = letters.filter((l) => {
    if (activeTab === "Unread") return !l.isRead;
    return true;
  });

  const unreadCount = letters.filter((l) => !l.isRead).length;

  return (
    <AppLayout>
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-4">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-stone-800" style={{ fontWeight: 300 }}>
            Inbox
          </h1>
          {!loading && unreadCount > 0 && (
            <span
              className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-500"
              style={{ fontSize: "12px" }}
            >
              {unreadCount} new
            </span>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs transition-all duration-200 border ${
                activeTab === tab
                  ? "bg-rose-500 text-white border-rose-500"
                  : "bg-white text-stone-500 border-pink-100 hover:border-rose-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        {loading ? (
          <LetterCardSkeleton count={4} />
        ) : needsDepartment ? (
          <EmptyState
            icon={<Inbox size={28} strokeWidth={1} />}
            title="Choose your department"
            description="Your inbox is empty until you pick your department in Profile. Pulses sent to that department will show up here."
            action={
              <button
                onClick={() => navigate("/profile")}
                className="px-5 py-2.5 rounded-full bg-violet-500 text-white text-sm hover:bg-violet-600 transition-colors"
              >
                Go to Profile
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <>
            <p className="text-stone-400 text-xs text-center px-2 pb-1">
              Inbox shows pulses sent to your Profile department only. Change it in Profile if you
              sent to a different department.
            </p>
            <EmptyState
              icon={<Inbox size={28} strokeWidth={1} />}
              title="No pulses yet"
              description="When someone sends an anonymous pulse to your department, it will appear here."
            />
          </>
        ) : (
          filtered.map((letter) => (
            <LetterCard
              key={letter.id}
              letter={letter}
              variant="inbox"
              onClick={() => navigate(`/inbox/${letter.id}`)}
            />
          ))
        )}
      </div>
    </AppLayout>
  );
}
