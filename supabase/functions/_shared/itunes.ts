import { coverColorFromSeed, formatDurationMs } from "./freqblog.ts";

export type ItunesSearchResult = {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  trackTimeMillis?: number;
  previewUrl?: string;
};

export type AppleChartEntry = {
  id: string;
  name: string;
  artistName: string;
};

export function itunesExternalId(trackId: number | string): string {
  return `itunes:${trackId}`;
}

export function mapItunesHit(hit: ItunesSearchResult) {
  return {
    externalId: itunesExternalId(hit.trackId),
    title: hit.trackName,
    artist: hit.artistName,
    album: hit.collectionName?.trim() || "Single",
    duration: formatDurationMs(hit.trackTimeMillis ?? null),
    coverColor: coverColorFromSeed(hit.trackName, hit.artistName),
    previewUrl: hit.previewUrl ?? null,
  };
}

export async function searchItunes(q: string, limit = 20): Promise<ItunesSearchResult[]> {
  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", q);
  url.searchParams.set("entity", "song");
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("media", "music");

  const res = await fetch(url);
  if (!res.ok) return [];

  const data = (await res.json()) as { results?: ItunesSearchResult[] };
  const seen = new Set<number>();
  const out: ItunesSearchResult[] = [];
  for (const item of data.results ?? []) {
    if (!item.trackId || !item.trackName || !item.artistName) continue;
    if (seen.has(item.trackId)) continue;
    seen.add(item.trackId);
    out.push(item);
  }
  return out;
}

export async function lookupItunesTracks(trackIds: string[]): Promise<ItunesSearchResult[]> {
  const unique = [...new Set(trackIds.filter(Boolean))];
  if (unique.length === 0) return [];

  const url = new URL("https://itunes.apple.com/lookup");
  url.searchParams.set("id", unique.join(","));
  const res = await fetch(url);
  if (!res.ok) return [];

  const data = (await res.json()) as { results?: ItunesSearchResult[] };
  return (data.results ?? []).filter((r) => r.trackId && r.trackName && r.artistName);
}

export type CatalogSongHit = ReturnType<typeof mapItunesHit>;

function trackIdFromExternalId(externalId: string): string | null {
  if (externalId.startsWith("itunes:")) return externalId.slice(7);
  return null;
}

function pickBestItunesMatch(
  title: string,
  artist: string,
  results: ItunesSearchResult[]
): ItunesSearchResult | null {
  const titleKey = title.trim().toLowerCase();
  const artistKey = artist.trim().toLowerCase();
  const withPreview = results.filter((r) => r.previewUrl);

  return (
    withPreview.find(
      (r) =>
        r.trackName.trim().toLowerCase() === titleKey &&
        r.artistName.trim().toLowerCase() === artistKey
    ) ??
    withPreview.find((r) => r.trackName.trim().toLowerCase() === titleKey) ??
    withPreview[0] ??
    null
  );
}

export async function searchItunesByMetadata(
  title: string,
  artist: string
): Promise<ItunesSearchResult | null> {
  const hits = await searchItunes(`${title} ${artist}`.trim(), 8);
  return pickBestItunesMatch(title, artist, hits);
}

export async function ensureSongHitPreviews<T extends CatalogSongHit>(hits: T[]): Promise<T[]> {
  const withPreview: T[] = [];
  const needsLookup: T[] = [];

  for (const hit of hits) {
    if (hit.previewUrl) withPreview.push(hit);
    else needsLookup.push(hit);
  }

  if (needsLookup.length === 0) return withPreview;

  const trackIds = needsLookup
    .map((hit) => trackIdFromExternalId(hit.externalId))
    .filter((id): id is string => Boolean(id));

  const lookedUp = await lookupItunesTracks(trackIds);
  const previewById = new Map(
    lookedUp
      .filter((track) => track.previewUrl)
      .map((track) => [String(track.trackId), track.previewUrl!])
  );

  const stillMissing: T[] = [];
  for (const hit of needsLookup) {
    const trackId = trackIdFromExternalId(hit.externalId);
    const previewUrl = trackId ? (previewById.get(trackId) ?? null) : null;
    if (previewUrl) withPreview.push({ ...hit, previewUrl });
    else stillMissing.push(hit);
  }

  if (stillMissing.length > 0) {
    const fallbacks = await Promise.all(
      stillMissing.map(async (hit) => {
        const match = await searchItunesByMetadata(hit.title, hit.artist);
        if (!match?.previewUrl) return null;

        return {
          ...hit,
          previewUrl: match.previewUrl,
          externalId: itunesExternalId(match.trackId),
          album:
            hit.album === "Single" && match.collectionName
              ? match.collectionName.trim()
              : hit.album,
          duration:
            hit.duration === "—" && match.trackTimeMillis
              ? formatDurationMs(match.trackTimeMillis)
              : hit.duration,
        };
      })
    );

    for (const enriched of fallbacks) {
      if (enriched) withPreview.push(enriched);
    }
  }

  return withPreview;
}

async function fetchAppleChart(country: string, limit: number): Promise<AppleChartEntry[]> {
  const url = `https://rss.marketingtools.apple.com/api/v2/${country}/music/most-played/${limit}/songs.json`;
  const res = await fetch(url);
  if (!res.ok) return [];

  const data = (await res.json()) as {
    feed?: { results?: AppleChartEntry[] };
  };
  return data.feed?.results ?? [];
}

export async function fetchTrendingItunes(limit = 20): Promise<ItunesSearchResult[]> {
  const [ph, us] = await Promise.all([
    fetchAppleChart("ph", limit),
    fetchAppleChart("us", limit),
  ]);

  const chartEntries: AppleChartEntry[] = [];
  const seen = new Set<string>();
  for (const entry of [...ph, ...us]) {
    if (!entry.id || seen.has(entry.id)) continue;
    seen.add(entry.id);
    chartEntries.push(entry);
    if (chartEntries.length >= limit) break;
  }

  if (chartEntries.length === 0) return [];

  const lookedUp = await lookupItunesTracks(chartEntries.map((e) => e.id));
  const byId = new Map(lookedUp.map((t) => [String(t.trackId), t]));

  const out: ItunesSearchResult[] = [];
  for (const entry of chartEntries) {
    const track = byId.get(entry.id);
    if (track) {
      out.push(track);
    }
  }
  return out.slice(0, limit);
}
