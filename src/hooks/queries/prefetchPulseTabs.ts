import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePulseApi } from "../../context/PulseProvider";
import { staleTimes } from "../../lib/cacheConfig";
import { pulseKeys } from "../../lib/queryKeys";
import {
  fetchDepartments,
  fetchInbox,
  fetchSentLetters,
  fetchWall,
} from "../../lib/pulseFetchers";

/** Warm tab caches after Home mounts so Inbox / Wall / Sent open instantly. */
export function usePrefetchPulseTabs() {
  const queryClient = useQueryClient();
  const { apiEnabled, apiReady } = usePulseApi();

  useEffect(() => {
    if (!apiReady) return;

    const prefetch = async () => {
      await Promise.all([
        queryClient.prefetchQuery({
          queryKey: pulseKeys.inbox("all"),
          queryFn: () => fetchInbox(apiEnabled, "all"),
          staleTime: staleTimes.lists,
          meta: { prefetch: true },
        }),
        queryClient.prefetchQuery({
          queryKey: pulseKeys.sent(),
          queryFn: () => fetchSentLetters(apiEnabled),
          staleTime: staleTimes.lists,
          meta: { prefetch: true },
        }),
        queryClient.prefetchQuery({
          queryKey: pulseKeys.wall("trending"),
          queryFn: () => fetchWall(apiEnabled, "trending"),
          staleTime: staleTimes.lists,
          meta: { prefetch: true },
        }),
        queryClient.prefetchQuery({
          queryKey: pulseKeys.departments(),
          queryFn: () => fetchDepartments(apiEnabled),
          staleTime: staleTimes.departments,
          meta: { prefetch: true },
        }),
      ]);
    };

    void prefetch();
  }, [apiEnabled, apiReady, queryClient]);
}
