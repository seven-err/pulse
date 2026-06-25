import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { checkApiHealth, isDemoMode, isRemoteApiConfigured } from "../api/pulseApi";

interface PulseContextValue {
  apiEnabled: boolean;
  apiReady: boolean;
}

const PulseContext = createContext<PulseContextValue>({
  apiEnabled: false,
  apiReady: false,
});

export function PulseProvider({ children }: { children: ReactNode }) {
  const [apiEnabled, setApiEnabled] = useState(isRemoteApiConfigured && !isDemoMode);
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    if (isDemoMode) {
      setApiEnabled(false);
      setApiReady(true);
      return;
    }

    let cancelled = false;

    const probe = async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const ok = await checkApiHealth();
        if (cancelled) return;
        if (ok) {
          setApiEnabled(true);
          setApiReady(true);
          return;
        }
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
      if (!cancelled) {
        setApiEnabled(isRemoteApiConfigured);
        setApiReady(true);
      }
    };

    probe();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <PulseContext.Provider value={{ apiEnabled, apiReady }}>
      {children}
    </PulseContext.Provider>
  );
}

export function usePulseApi() {
  return useContext(PulseContext);
}
