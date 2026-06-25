import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { EyeOff, MessageCircle, Trash2, ChevronRight, Shield, Building2 } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { clearServerSession, updateSessionSettings } from "../api/pulseApi";
import { clearSession, getSchoolName } from "../api/sessionStorage";
import { usePulseApi } from "../context/PulseProvider";
import {
  getDemoAllowReplies,
  getDemoDepartmentId,
  setDemoAllowReplies,
  setDemoDepartmentId,
} from "../data/demoStore";
import { useDepartments, useSessionProfile } from "../hooks/queries/usePulseQueries";
import { pulseKeys } from "../lib/queryKeys";
import { clearPersistedPulseCache } from "../lib/cachePersistence";
import { ProfileSkeleton } from "../components/skeletons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const NO_DEPARTMENT = "__no_department__";

export function ProfileScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { apiEnabled, apiReady } = usePulseApi();
  const { data: profile, isPending: profilePending } = useSessionProfile();
  const { data: departments = [], isPending: deptPending } = useDepartments();

  const [schoolName, setSchoolName] = useState(
    getSchoolName() ?? "Cebu Roosevelt Memorial Colleges (CRMC)"
  );
  const [departmentId, setDepartmentId] = useState("");
  const [allowReplies, setAllowReplies] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!apiReady) return;
    if (!apiEnabled) {
      setDepartmentId(getDemoDepartmentId() ?? "");
      setAllowReplies(getDemoAllowReplies());
      setInitialized(true);
      return;
    }
    if (profilePending) return;
    if (profile) {
      setSchoolName(profile.schoolName);
      if (profile.departmentId) setDepartmentId(profile.departmentId);
      setAllowReplies(profile.allowReplies);
    }
    setInitialized(true);
  }, [apiEnabled, apiReady, profile, profilePending]);

  const loading = !apiReady || (!apiEnabled ? deptPending : profilePending || deptPending || !initialized);

  const persistSettings = async (patch: Parameters<typeof updateSessionSettings>[0]) => {
    if (!apiEnabled) {
      if (patch.departmentId !== undefined) setDemoDepartmentId(patch.departmentId);
      if (patch.allowReplies !== undefined) setDemoAllowReplies(patch.allowReplies);
      return;
    }
    try {
      await updateSessionSettings(patch);
      queryClient.invalidateQueries({ queryKey: pulseKeys.session() });
      queryClient.invalidateQueries({ queryKey: pulseKeys.inbox("all") });
      queryClient.invalidateQueries({ queryKey: pulseKeys.inbox("unread") });
    } catch {
      /* keep local UI state */
    }
  };

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`w-11 h-6 rounded-full transition-all duration-300 relative flex-shrink-0 ${value ? "bg-rose-500" : "bg-stone-200"}`}
    >
      <div
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-300 ${value ? "left-5" : "left-0.5"}`}
      />
    </button>
  );

  const handleClearSession = async () => {
    if (apiEnabled) {
      try {
        await clearServerSession();
      } catch {
        /* local clear still applies */
      }
    }
    clearSession();
    clearPersistedPulseCache();
    queryClient.clear();
    navigate("/");
  };

  const selectedDept = departments.find((d) => d.id === departmentId);

  return (
    <AppLayout>
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-pink-50 px-5 py-4">
        <h1 className="text-stone-800" style={{ fontWeight: 300 }}>
          Profile
        </h1>
      </div>

      {loading ? (
        <ProfileSkeleton />
      ) : (
        <div className="px-5 py-6 space-y-5">
          <div className="flex flex-col items-center py-6 bg-white rounded-2xl border border-pink-50 shadow-sm">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-3"
              style={{
                background: "linear-gradient(135deg, rgba(244,63,94,0.15), rgba(168,85,247,0.15))",
              }}
            >
              <EyeOff size={32} className="text-rose-400" strokeWidth={1} />
            </div>
            <p className="text-stone-700 text-sm">Anonymous</p>
            <p className="text-stone-400 text-xs mt-0.5">{schoolName}</p>
            {selectedDept && (
              <p className="text-violet-500 text-xs mt-1">{selectedDept.name}</p>
            )}
            <div className="mt-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-500 text-xs">
              <Shield size={11} />
              School verified
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-pink-50 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={15} className="text-stone-400" strokeWidth={1.5} />
              <p className="text-stone-600 text-sm">Your department</p>
            </div>
            <p className="text-stone-400 text-xs mb-3">
              Pick your department to see pulses sent to it in your inbox. No names, no accounts.
            </p>
            <Select
              value={departmentId || NO_DEPARTMENT}
              onValueChange={(value) => {
                const id = value === NO_DEPARTMENT ? "" : value;
                setDepartmentId(id);
                persistSettings({ departmentId: id || null });
              }}
            >
              <SelectTrigger className="w-full h-auto px-3 py-2.5 rounded-xl bg-pink-50/50 border-pink-100 text-stone-700 text-sm shadow-none focus-visible:ring-rose-200">
                <SelectValue placeholder="Select department (for inbox)" />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={4} className="rounded-xl border-pink-100">
                <SelectItem value={NO_DEPARTMENT}>Select department (for inbox)</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-white rounded-2xl border border-pink-50 shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-400 flex items-center justify-center flex-shrink-0">
                <MessageCircle size={16} strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-stone-700 text-sm">Allow replies</p>
                <p className="text-stone-400" style={{ fontSize: "11px" }}>
                  Let others reply to your sent letters
                </p>
              </div>
              <Toggle
                value={allowReplies}
                onChange={(v) => {
                  setAllowReplies(v);
                  persistSettings({ allowReplies: v });
                }}
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-violet-50 border border-violet-100">
            <p className="text-violet-600 text-sm mb-1">Your privacy</p>
            <p className="text-violet-400 text-xs leading-relaxed">
              Pulse does not store your identity. All pulses are anonymous. Your session is local to
              your device — no account, no login.
            </p>
          </div>

          <button
            onClick={handleClearSession}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-pink-50 shadow-sm hover:bg-red-50 hover:border-red-100 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-400 group-hover:bg-red-100 flex items-center justify-center">
                <Trash2 size={15} strokeWidth={1.5} />
              </div>
              <div className="text-left">
                <p className="text-stone-700 text-sm">Clear local session</p>
                <p className="text-stone-400" style={{ fontSize: "11px" }}>
                  Sign out and return to welcome screen
                </p>
              </div>
            </div>
            <ChevronRight size={15} className="text-stone-300" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </AppLayout>
  );
}
