import { useEffect } from "react";
import { useNavigate } from "react-router";
import { usePulseApi } from "../context/PulseProvider";
import { useSessionProfile } from "./queries/usePulseQueries";

export function useModeratorGate() {
  const navigate = useNavigate();
  const { apiEnabled, apiReady } = usePulseApi();
  const { data: profile, isPending } = useSessionProfile();

  useEffect(() => {
    if (!apiReady || !apiEnabled || isPending) return;
    if (!profile?.isModerator) {
      navigate("/admin/login", { replace: true });
    }
  }, [apiEnabled, apiReady, navigate, profile, isPending]);

  return !apiEnabled || (!isPending && Boolean(profile?.isModerator));
}
