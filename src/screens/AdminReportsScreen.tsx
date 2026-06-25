import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, CheckCircle, Trash2 } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { ReportCardSkeleton } from "../components/skeletons";
import type { Report } from "../data/mockData";
import { updateAdminReport } from "../api/pulseApi";
import { usePulseApi } from "../context/PulseProvider";
import { useModeratorGate } from "../hooks/useModeratorGate";
import { useAdminReports } from "../hooks/queries/usePulseQueries";
import { pulseKeys } from "../lib/queryKeys";

const TABS = ["Pending", "Reviewed", "Resolved"];

export function AdminReportsScreen() {
  const queryClient = useQueryClient();
  const { apiEnabled, apiReady } = usePulseApi();
  const modReady = useModeratorGate();
  const [activeTab, setActiveTab] = useState("Pending");

  const status = activeTab.toLowerCase();
  const { data, isPending } = useAdminReports(status);
  const reports = data?.reports ?? [];
  const filtered = reports.filter((r) => r.status === status);
  const loading = !apiReady || (apiEnabled && (!modReady || isPending));

  const updateStatus = async (id: string, newStatus: Report["status"], removeContent?: boolean) => {
    queryClient.setQueryData(
      pulseKeys.adminReports(status),
      (old: { reports: Report[] } | undefined) =>
        old
          ? { reports: old.reports.map((r) => (r.id === id ? { ...r, status: newStatus } : r)) }
          : old
    );
    if (apiEnabled && (newStatus === "reviewed" || newStatus === "resolved")) {
      await updateAdminReport(id, newStatus, removeContent).catch(() => {});
      queryClient.invalidateQueries({ queryKey: pulseKeys.adminReports(status) });
    }
  };

  const statusColor = (s: string) => {
    if (s === "pending") return "bg-red-50 text-red-400";
    if (s === "reviewed") return "bg-amber-50 text-amber-500";
    return "bg-emerald-50 text-emerald-500";
  };

  if (loading) {
    return (
      <AppLayout hideNav>
        <Header title="Admin Reports" />
        <div className="px-5 py-4">
          <ReportCardSkeleton count={4} />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout hideNav>
      <Header title="Admin Reports" />

      <div className="sticky top-[57px] z-30 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-3">
        <div className="flex gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs border transition-all duration-200 ${
                activeTab === tab
                  ? "bg-rose-500 text-white border-rose-500"
                  : "bg-white text-stone-500 border-pink-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-stone-300 text-sm">
            No {activeTab.toLowerCase()} reports
          </div>
        ) : (
          filtered.map((report) => (
            <div
              key={report.id}
              className="bg-white rounded-2xl border border-pink-50 shadow-sm p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-stone-700 text-sm">{report.reason}</p>
                  <p className="text-stone-400 text-xs mt-0.5">{report.date}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] flex-shrink-0 ${statusColor(report.status)}`}
                >
                  {report.status}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-100">
                <p className="text-stone-500 text-xs italic line-clamp-2">
                  {report.contentPreview}
                </p>
              </div>

              <div className="flex gap-2">
                {report.status === "pending" && (
                  <>
                    <button
                      onClick={() => updateStatus(report.id, "reviewed")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 text-violet-500 text-xs hover:bg-violet-100 transition-colors"
                    >
                      <Eye size={12} strokeWidth={1.5} />
                      Review
                    </button>
                    <button
                      onClick={() => updateStatus(report.id, "resolved")}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-500 text-xs hover:bg-emerald-100 transition-colors"
                    >
                      <CheckCircle size={12} strokeWidth={1.5} />
                      Resolve
                    </button>
                    <button
                      onClick={() => updateStatus(report.id, "resolved", true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-400 text-xs hover:bg-red-100 transition-colors ml-auto"
                    >
                      <Trash2 size={12} strokeWidth={1.5} />
                      Remove
                    </button>
                  </>
                )}
                {report.status === "reviewed" && (
                  <button
                    onClick={() => updateStatus(report.id, "resolved")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-500 text-xs hover:bg-emerald-100 transition-colors"
                  >
                    <CheckCircle size={12} strokeWidth={1.5} />
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </AppLayout>
  );
}
