import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { School, ArrowRight, AlertCircle, QrCode } from "lucide-react";
import { AppLayout } from "../layouts/AppLayout";
import { Header } from "../components/Header";
import { PrimaryButton } from "../components/PrimaryButton";
import { SafetyNotice } from "../components/SafetyNotice";
import { verifySchool, shouldUseLiveApi } from "../api/pulseApi";
import { setSchoolName, setSessionToken } from "../api/sessionStorage";
import { usePulseApi } from "../context/PulseProvider";
import { parseSchoolCodeFromInput } from "../utils/schoolAccessUrl";
import { ensureDemoStore } from "../data/demoStore";

/** Optional gate for offline demo builds — set VITE_DEMO_SCHOOL_CODE in env if you want one fixed code. */
function isDemoSchoolCodeAccepted(code: string): boolean {
  const configured = import.meta.env.VITE_DEMO_SCHOOL_CODE?.trim().toUpperCase();
  if (configured) return code === configured;
  return code.length >= 3;
}

export function SchoolAccessScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { apiEnabled } = usePulseApi();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fromQr, setFromQr] = useState(false);

  useEffect(() => {
    const raw = searchParams.get("code");
    if (!raw) return;
    const parsed = parseSchoolCodeFromInput(raw);
    if (parsed) {
      setCode(parsed);
      setFromQr(true);
      setError("");
    }
  }, [searchParams]);

  const handleContinue = async () => {
    if (!code.trim()) {
      setError("Please enter your school code.");
      return;
    }

    setLoading(true);
    setError("");

    const normalized = code.trim().toUpperCase();

    if (shouldUseLiveApi(apiEnabled)) {
      try {
        const result = await verifySchool(normalized);
        setSessionToken(result.sessionToken);
        setSchoolName(result.school.name);
        navigate("/home");
        return;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not verify school code.");
        setLoading(false);
        return;
      }
    }

    setTimeout(() => {
      if (isDemoSchoolCodeAccepted(normalized)) {
        setSchoolName("Demo School");
        ensureDemoStore();
        navigate("/home");
      } else {
        setLoading(false);
        setError("Invalid school code. Please try again or scan your school QR code.");
      }
    }, 800);
  };

  return (
    <AppLayout hideNav>
      <Header showBack title="" />
      <div className="px-5 pt-6 pb-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-sm"
            style={{ background: "linear-gradient(135deg, rgba(244,63,94,0.1), rgba(168,85,247,0.1))" }}>
            <School size={28} className="text-rose-400" strokeWidth={1.5} />
          </div>
          <h1 className="text-stone-800 mb-2">Enter school code</h1>
          <p className="text-stone-400 text-sm leading-relaxed max-w-xs">
            Pulse is only available within your school community. Enter the code provided by your school.
          </p>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <input
              type="text"
              value={code}
              onChange={e => { setCode(e.target.value.toUpperCase()); setError(""); setFromQr(false); }}
              placeholder="School code"
              className={`w-full px-4 py-4 rounded-2xl bg-pink-50/50 border text-center text-stone-700 placeholder-stone-300 outline-none focus:ring-2 transition-all duration-200 tracking-widest ${
                error
                  ? "border-red-200 focus:ring-red-100"
                  : "border-pink-100 focus:ring-rose-100 focus:border-rose-200"
              }`}
              onKeyDown={e => e.key === "Enter" && handleContinue()}
              maxLength={12}
            />
          </div>

          {fromQr && code && !error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <QrCode size={15} className="text-emerald-500 flex-shrink-0" strokeWidth={1.5} />
              <p className="text-emerald-600 text-sm">School code pre-filled from QR scan.</p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100">
              <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          )}

          <PrimaryButton
            onClick={handleContinue}
            loading={loading}
            disabled={loading}
            icon={!loading ? <ArrowRight size={16} /> : undefined}
            className="mb-1"
          >
            {loading ? "Verifying…" : "Continue"}
          </PrimaryButton>
        </div>

        <SafetyNotice
          className="mt-5"
          message="Pulse is only available within your school community. No account needed."
        />

        <div className="mt-8 p-4 rounded-2xl bg-violet-50 border border-violet-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
              <QrCode size={18} className="text-violet-500" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-violet-700 text-sm">Have a school QR code?</p>
              <p className="text-violet-400 text-xs mt-0.5">Scan it with your camera — your code will pre-fill here automatically.</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
