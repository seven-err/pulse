export const pulseKeys = {
  all: ["pulse"] as const,
  session: () => [...pulseKeys.all, "session"] as const,
  departments: () => [...pulseKeys.all, "departments"] as const,
  inbox: (filter: string) => [...pulseKeys.all, "inbox", filter] as const,
  sent: () => [...pulseKeys.all, "sent"] as const,
  letter: (id: string) => [...pulseKeys.all, "letter", id] as const,
  wall: (sort: string, dept?: string) =>
    [...pulseKeys.all, "wall", sort, dept ?? "all"] as const,
  trendingSongs: () => [...pulseKeys.all, "songs", "trending"] as const,
  searchSongs: (q: string) => [...pulseKeys.all, "songs", "search", q] as const,
  adminStats: () => [...pulseKeys.all, "admin", "stats"] as const,
  adminQueue: () => [...pulseKeys.all, "admin", "queue"] as const,
  adminReports: (status: string) => [...pulseKeys.all, "admin", "reports", status] as const,
  adminSchoolCode: () => [...pulseKeys.all, "admin", "school-code"] as const,
};
