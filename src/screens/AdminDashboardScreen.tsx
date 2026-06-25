import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, Flag, Users, Globe, Eye, Trash2, BellOff, ChevronRight, LogOut } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { AdminStatCard } from "../components/AdminStatCard";
import { SchoolCodeQr } from "../components/SchoolCodeQr";
import { AdminGateSkeleton } from "../components/skeletons";
import { clearServerSession, moderateLetter } from "../api/pulseApi";
import { clearSession } from "../api/sessionStorage";
import { usePulseApi } from "../context/PulseProvider";
import { useModeratorGate } from "../hooks/useModeratorGate";
import {
  useAdminQueue,
  useAdminSchoolCode,
  useAdminStats,
  useSessionProfile,
} from "../hooks/queries/usePulseQueries";
import { pulseKeys } from "../lib/queryKeys";
import { clearPersistedPulseCache } from "../lib/cachePersistence";

export function AdminDashboardScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { apiEnabled, apiReady } = usePulseApi();
  const modReady = useModeratorGate();
  const { data: profile } = useSessionProfile();
  const { data: stats, isPending: statsPending } = useAdminStats();
  const { data: queue = [], isPending: queuePending } = useAdminQueue();
  const { data: schoolCode } = useAdminSchoolCode();

  const loading = !apiReady || (apiEnabled && (!modReady || statsPending || queuePending));
  const schoolName = apiEnabled ? (profile?.schoolName ?? "") : "Demo School";

  if (loading) {
    return (
      <AppLayout hideNav>
        <Header title="Admin Dashboard" />
        <AdminGateSkeleton />
      </AppLayout>
    );
  }

  const handleModeration = async (id: string, action: "approve" | "hide" | "delete") => {
    if (!apiEnabled || !id) return;
    await moderateLetter(id, action).catch(() => {});
    queryClient.invalidateQueries({ queryKey: pulseKeys.adminQueue() });
    queryClient.invalidateQueries({ queryKey: pulseKeys.adminStats() });
  };

  const handleSignOut = async () => {
    if (apiEnabled) await clearServerSession().catch(() => undefined);
    clearSession();
    clearPersistedPulseCache();
    queryClient.clear();
    navigate("/admin/login", { replace: true });
  };

  return (
    <AppLayout hideNav>
      <Header title="Admin Dashboard" />

      <div className="px-5 pt-4 pb-8 space-y-5">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-violet-50 border border-violet-100">
          <Shield size={14} className="text-violet-500" strokeWidth={1.5} />
          <p className="text-violet-600 text-xs">School Moderator Access · {schoolName}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <AdminStatCard
            label="Pending flags"
            value={stats?.pendingFlags ?? 0}
            icon={<Flag size={16} strokeWidth={1.5} />}
            color="rose"
          />
          <AdminStatCard
            label="Reported letters"
            value={stats?.reportedLetters ?? 0}
            icon={<Flag size={16} strokeWidth={1.5} />}
            color="amber"
          />
          <AdminStatCard
            label="Active users today"
            value={stats?.activeUsersToday ?? 0}
            icon={<Users size={16} strokeWidth={1.5} />}
            color="emerald"
          />
          <AdminStatCard
            label="Wall posts"
            value={stats?.publicWallPosts ?? 0}
            icon={<Globe size={16} strokeWidth={1.5} />}
            color="violet"
            onClick={() => navigate("/admin/wall")}
          />
        </div>

        {schoolCode && (
          <SchoolCodeQr accessCode={schoolCode.accessCode} schoolName={schoolCode.schoolName} />
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-stone-600 text-sm">Flagged content</p>
            <button
              onClick={() => navigate("/admin/reports")}
              className="text-xs text-rose-400 hover:text-rose-500 flex items-center gap-1"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>

          <div className="space-y-2">
            {queue.map((item) => (
              <div
                key={item.id || item.preview}
                className="bg-white rounded-2xl border border-pink-50 shadow-sm p-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      item.status === "pending" ? "bg-red-400" : "bg-stone-300"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-stone-600 text-sm line-clamp-2 italic">{item.preview}</p>
                    <p className="text-stone-400 text-xs mt-1">{item.time}</p>
                  </div>
                </div>

                {item.status === "pending" && item.id && (
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleModeration(item.id, "approve")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-xs hover:bg-emerald-100 transition-colors"
                    >
                      <Eye size={12} strokeWidth={1.5} />
                      Approve
                    </button>
                    <button
                      onClick={() => handleModeration(item.id, "hide")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 text-stone-500 text-xs hover:bg-stone-100 transition-colors"
                    >
                      <BellOff size={12} strokeWidth={1.5} />
                      Hide
                    </button>
                    <button
                      onClick={() => handleModeration(item.id, "delete")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-400 text-xs hover:bg-red-100 transition-colors ml-auto"
                    >
                      <Trash2 size={12} strokeWidth={1.5} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => navigate("/admin/reports")}
          className="w-full py-3.5 rounded-full text-white text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
          style={{ background: "linear-gradient(135deg, #f43f5e, #a855f7)" }}
        >
          <Flag size={15} strokeWidth={1.5} />
          View All Reports
        </button>

        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-violet-100 text-violet-500 text-sm hover:bg-violet-50 transition-colors"
        >
          <LogOut size={15} strokeWidth={1.5} />
          Sign out
        </button>
      </div>
    </AppLayout>
  );
}
