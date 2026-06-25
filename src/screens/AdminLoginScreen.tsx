import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Shield, ArrowRight, AlertCircle } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { PrimaryButton } from "../components/PrimaryButton";
import { verifyModerator } from "../api/pulseApi";
import { setSchoolName, setSessionToken } from "../api/sessionStorage";
import { usePulseApi } from "../context/PulseProvider";
import { useSessionProfile } from "../hooks/queries/usePulseQueries";

export function AdminLoginScreen() {
  const navigate = useNavigate();
  const { apiEnabled } = usePulseApi();
  const { data: profile, isPending } = useSessionProfile();
  const [schoolCode, setSchoolCode] = useState("");
  const [modCode, setModCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiEnabled || isPending) return;
    if (profile?.isModerator) navigate("/admin", { replace: true });
  }, [apiEnabled, isPending, profile, navigate]);

  const handleLogin = async () => {
    if (!schoolCode.trim() || !modCode.trim()) {
      setError("Enter both your school code and moderator code.");
      return;
    }

    if (!apiEnabled) {
      setError("Moderator login requires a live API connection.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await verifyModerator(schoolCode, modCode);
      setSessionToken(result.sessionToken);
      setSchoolName(result.school.name);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in as moderator.");
      setLoading(false);
    }
  };

  return (
    <AppLayout hideNav>
      <Header showBack title="" />
      <div className="px-5 pt-6 pb-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-sm"
            style={{
              background: "linear-gradient(135deg, rgba(139,92,246,0.12), rgba(168,85,247,0.08))",
            }}
          >
            <Shield size={28} className="text-violet-500" strokeWidth={1.5} />
          </div>
          <h1 className="text-stone-800 mb-2">Moderator sign in</h1>
          <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
            Enter the school and moderator codes provided by your Pulse administrator.
          </p>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={schoolCode}
            onChange={(e) => {
              setSchoolCode(e.target.value.toUpperCase());
              setError("");
            }}
            placeholder="School code"
            className="w-full px-4 py-4 rounded-2xl bg-violet-50/50 border border-violet-100 text-center text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-violet-100 tracking-widest"
            maxLength={12}
          />
          <input
            type="password"
            value={modCode}
            onChange={(e) => {
              setModCode(e.target.value.toUpperCase());
              setError("");
            }}
            placeholder="Moderator code"
            className="w-full px-4 py-4 rounded-2xl bg-violet-50/50 border border-violet-100 text-center text-stone-700 placeholder-stone-300 outline-none focus:ring-2 focus:ring-violet-100 tracking-widest"
            maxLength={24}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100">
              <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          )}

          <PrimaryButton
            onClick={handleLogin}
            loading={loading}
            disabled={loading || !apiEnabled}
            icon={!loading ? <ArrowRight size={16} /> : undefined}
          >
            {loading ? "Signing in…" : "Sign in"}
          </PrimaryButton>
        </div>
      </div>
    </AppLayout>
  );
}
