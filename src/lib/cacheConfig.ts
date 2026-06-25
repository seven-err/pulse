/** How long cached data is treated as fresh before a background refetch. */
export const staleTimes = {
  /** Session profile — changes rarely (department, allow replies). */
  session: 10 * 60 * 1000,
  /** Department list — essentially static for a school. */
  departments: 15 * 60 * 1000,
  /** Inbox, sent, wall — user-facing lists; longer cache for instant tab switches. */
  lists: 3 * 60 * 1000,
  /** Single letter detail. */
  letter: 10 * 60 * 1000,
  /** Trending songs catalog. */
  trendingSongs: 10 * 60 * 1000,
  /** Song search results. */
  searchSongs: 60 * 1000,
  /** Admin dashboard metrics. */
  admin: 60 * 1000,
  /** Admin school access code. */
  adminSchoolCode: 10 * 60 * 1000,
} as const;
