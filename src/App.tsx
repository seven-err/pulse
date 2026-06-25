import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { CachePersister } from "./components/CachePersister";
import { DevTools } from "./components/DevTools";
import { DemoStoreSync } from "./components/DemoStoreSync";
import { PulseProvider } from "./context/PulseProvider";
import { queryClient } from "./lib/queryClient";
import { AppRoutes } from "./routes/AppRoutes";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CachePersister />
      <PulseProvider>
        <DemoStoreSync />
        <BrowserRouter>
          <AppRoutes />
          <DevTools />
        </BrowserRouter>
      </PulseProvider>
    </QueryClientProvider>
  );
}
