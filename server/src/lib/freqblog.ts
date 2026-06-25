const API_BASE = "https://api.freqblog.com";

const COVER_COLORS = [
  "#fda4af",
  "#fde68a",
  "#c4b5fd",
  "#6ee7b7",
  "#93c5fd",
  "#fca5a5",
  "#7dd3fc",
  "#d8b4fe",
  "#fdba74",
  "#f9a8d4",
];

export type FreqblogSearchHit = {
  itunes_track_id: string;
  track_name: string;
  artist_name: string;
  album_name?: string | null;
  duration_ms?: number | null;
  isrc?: string | null;
  preview_url?: string | null;
};

export async function fetchItunesPreviewUrls(trackIds: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(trackIds.filter(isNumericItunesTrackId))];
  if (unique.length === 0) return new Map();

  const url = new URL("https://itunes.apple.com/lookup");
  url.searchParams.set("id", unique.join(","));
  const res = await fetch(url);
  if (!res.ok) return new Map();

  const data = (await res.json()) as {
    results?: Array<{ trackId?: number; previewUrl?: string }>;
  };
  const map = new Map<string, string>();
  for (const item of data.results ?? []) {
    if (item.trackId && item.previewUrl) {
      map.set(String(item.trackId), item.previewUrl);
    }
  }
  return map;
}

export function formatDurationMs(ms: number | null | undefined): string {
  if (!ms || ms <= 0) return "—";
  const total = Math.round(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function coverColorFromSeed(title: string, artist: string): string {
  const seed = `${title}|${artist}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return COVER_COLORS[hash % COVER_COLORS.length];
}

export function isNumericItunesTrackId(id: string): boolean {
  return /^\d+$/.test(id);
}

export function externalSongKey(hit: FreqblogSearchHit): string {
  if (hit.isrc) return hit.isrc;
  return `itunes:${hit.itunes_track_id}`;
}

function hitQuality(hit: FreqblogSearchHit): number {
  let score = 0;
  if (isNumericItunesTrackId(hit.itunes_track_id)) score += 4;
  if (hit.preview_url) score += 2;
  return score;
}

function dedupeHits(hits: FreqblogSearchHit[]): FreqblogSearchHit[] {
  const byKey = new Map<string, FreqblogSearchHit>();
  for (const hit of hits) {
    const key = externalSongKey(hit);
    const existing = byKey.get(key);
    if (!existing || hitQuality(hit) > hitQuality(existing)) {
      byKey.set(key, hit);
    }
  }
  return [...byKey.values()];
}

export async function searchFreqblog(
  q: string,
  apiKey: string,
  limit = 20
): Promise<FreqblogSearchHit[]> {
  const url = new URL(`${API_BASE}/search`);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", String(limit));

  const res = await fetch(url, { headers: { "X-Api-Key": apiKey } });
  if (!res.ok) {
    throw new Error(`FreqBlog search failed (${res.status})`);
  }

  const data = (await res.json()) as { results?: FreqblogSearchHit[] };
  return dedupeHits(data.results ?? []);
}

export function mapFreqblogHit(hit: FreqblogSearchHit, previewUrl?: string | null) {
  return {
    externalId: externalSongKey(hit),
    title: hit.track_name,
    artist: hit.artist_name,
    album: hit.album_name?.trim() || "Single",
    duration: formatDurationMs(hit.duration_ms),
    coverColor: coverColorFromSeed(hit.track_name, hit.artist_name),
    previewUrl: previewUrl ?? hit.preview_url ?? null,
  };
}
