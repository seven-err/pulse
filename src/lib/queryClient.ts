import { QueryClient } from "@tanstack/react-query";
import { staleTimes } from "./cacheConfig";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: staleTimes.lists,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 1,
    },
  },
});
