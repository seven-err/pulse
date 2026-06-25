import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePulseApi } from "../../context/PulseProvider";
import { staleTimes } from "../../lib/cacheConfig";
import { pulseKeys } from "../../lib/queryKeys";
import {
  fetchAdminQueue,
  fetchAdminReports,
  fetchAdminSchoolCode,
  fetchAdminStats,
  fetchDepartments,
  fetchInbox,
  fetchLetter,
  fetchSearchSongs,
  fetchSentLetters,
  fetchSessionProfile,
  fetchTrendingSongs,
  fetchWall,
} from "../../lib/pulseFetchers";

export function useSessionProfile() {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.session(),
    queryFn: fetchSessionProfile,
    enabled: apiReady && apiEnabled,
    staleTime: staleTimes.session,
  });
}

export function useDepartments() {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.departments(),
    queryFn: () => fetchDepartments(apiEnabled),
    enabled: apiReady,
    staleTime: staleTimes.departments,
  });
}

export function useInbox(filter: string) {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.inbox(filter),
    queryFn: () => fetchInbox(apiEnabled, filter),
    enabled: apiReady,
    staleTime: staleTimes.lists,
    placeholderData: keepPreviousData,
  });
}

export function useSentLetters() {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.sent(),
    queryFn: () => fetchSentLetters(apiEnabled),
    enabled: apiReady,
    staleTime: staleTimes.lists,
  });
}

export function useLetter(id: string | undefined) {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.letter(id ?? ""),
    queryFn: () => fetchLetter(apiEnabled, id ?? ""),
    enabled: apiReady && Boolean(id),
    staleTime: staleTimes.letter,
  });
}

export function useWall(sort: string, departmentId?: string | null) {
  const { apiEnabled, apiReady } = usePulseApi();
  const deptKey = departmentId ?? "all";

  return useQuery({
    queryKey: pulseKeys.wall(sort, deptKey),
    queryFn: () => fetchWall(apiEnabled, sort, departmentId),
    enabled: apiReady,
    staleTime: staleTimes.lists,
    placeholderData: keepPreviousData,
  });
}

export function useTrendingSongs(enabled = true) {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.trendingSongs(),
    queryFn: () => fetchTrendingSongs(apiEnabled),
    enabled: apiReady && enabled,
    staleTime: staleTimes.trendingSongs,
  });
}

export function useSearchSongs(query: string) {
  const { apiEnabled, apiReady } = usePulseApi();
  const trimmed = query.trim();

  return useQuery({
    queryKey: pulseKeys.searchSongs(trimmed),
    queryFn: () => fetchSearchSongs(apiEnabled, trimmed),
    enabled: apiReady && trimmed.length >= 1,
    staleTime: staleTimes.searchSongs,
    placeholderData: keepPreviousData,
  });
}

export function useAdminStats() {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.adminStats(),
    queryFn: () => fetchAdminStats(apiEnabled),
    enabled: apiReady,
    staleTime: staleTimes.admin,
  });
}

export function useAdminQueue() {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.adminQueue(),
    queryFn: () => fetchAdminQueue(apiEnabled),
    enabled: apiReady,
    staleTime: staleTimes.admin,
  });
}

export function useAdminSchoolCode() {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.adminSchoolCode(),
    queryFn: () => fetchAdminSchoolCode(apiEnabled),
    enabled: apiReady,
    staleTime: staleTimes.adminSchoolCode,
  });
}

export function useAdminReports(status: string) {
  const { apiEnabled, apiReady } = usePulseApi();

  return useQuery({
    queryKey: pulseKeys.adminReports(status),
    queryFn: () => fetchAdminReports(apiEnabled, status),
    enabled: apiReady,
    staleTime: staleTimes.admin,
    placeholderData: keepPreviousData,
  });
}
