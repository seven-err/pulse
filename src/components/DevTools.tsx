import { lazy, Suspense } from "react";

const CacheDebugPanel = import.meta.env.DEV
  ? lazy(() =>
      import("./dev/CacheDebugPanel").then((m) => ({
        default: m.CacheDebugPanel,
      }))
    )
  : null;

export function DevTools() {
  if (!CacheDebugPanel) return null;

  return (
    <Suspense fallback={null}>
      <CacheDebugPanel />
    </Suspense>
  );
}
