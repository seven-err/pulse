import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { usePulseApi } from "../context/PulseProvider";
import { subscribeDemoStore } from "../data/demoStore";
import { pulseKeys } from "../lib/queryKeys";

export function DemoStoreSync() {
  const { apiEnabled } = usePulseApi();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (apiEnabled) return;
    return subscribeDemoStore(() => {
      queryClient.invalidateQueries({ queryKey: pulseKeys.all });
    });
  }, [apiEnabled, queryClient]);

  return null;
}
