import { Hono } from "jsr:@hono/hono@4";
import { getSupabase } from "../client.ts";
import { mapFreqblogHit, searchFreqblog, fetchItunesPreviewUrls } from "../freqblog.ts";
import {
  ensureSongHitPreviews,
  fetchTrendingItunes,
  mapItunesHit,
  searchItunes,
} from "../itunes.ts";
import { mapSong } from "../serializers.ts";

export const songsRouter = new Hono();

type SongRow = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover_color: string;
  preview_url: string | null;
  spotify_id?: string | null;
};

type SongHit = ReturnType<typeof mapFreqblogHit>;

const SEARCH_LIMIT = 20;

function mergeSongHits(primary: SongHit[], supplemental: SongHit[]): SongHit[] {
  const seen = new Set<string>();
  const merged: SongHit[] = [];

  for (const hit of [...primary, ...supplemental]) {
    const key = `${hit.title.trim().toLowerCase()}|${hit.artist.trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(hit);
    if (merged.length >= SEARCH_LIMIT) break;
  }

  return merged;
}

function getFreqblogKey(): string | undefined {
  const key = Deno.env.get("FREQBLOG_API_KEY")?.trim();
  return key || undefined;
}

async function upsertSongFromHit(hit: SongHit): Promise<SongRow | null> {
  const supabase = getSupabase();

  const { data: existing } = await supabase
    .from("songs")
    .select("*")
    .eq("spotify_id", hit.externalId)
    .maybeSingle();

  if (existing) {
    if (!existing.preview_url && hit.previewUrl) {
      const { data: updated } = await supabase
        .from("songs")
        .update({ preview_url: hit.previewUrl })
        .eq("id", existing.id)
        .select("*")
        .single();
      return (updated ?? { ...existing, preview_url: hit.previewUrl }) as SongRow;
    }
    return existing as SongRow;
  }

  const { data: inserted, error } = await supabase
    .from("songs")
    .insert({
      title: hit.title,
      artist: hit.artist,
      album: hit.album,
      duration: hit.duration,
      cover_color: hit.coverColor,
      spotify_id: hit.externalId,
      preview_url: hit.previewUrl ?? null,
    })
    .select("*")
    .single();

  if (inserted) return inserted as SongRow;

  if (error) {
    const { data: retry } = await supabase
      .from("songs")
      .select("*")
      .eq("spotify_id", hit.externalId)
      .maybeSingle();
    if (retry) return retry as SongRow;
  }

  return null;
}

async function persistHits(hits: SongHit[]): Promise<SongRow[]> {
  const rows: SongRow[] = [];
  for (const hit of hits) {
    const row = await upsertSongFromHit(hit);
    if (row) rows.push(row);
  }
  return rows;
}

async function searchCatalog(q: string): Promise<SongHit[]> {
  const freqblogKey = getFreqblogKey();
  let freqblogResults: SongHit[] = [];

  if (freqblogKey && q.length >= 2) {
    try {
      const hits = await searchFreqblog(q, freqblogKey);
      if (hits.length > 0) {
        const previewMap = await fetchItunesPreviewUrls(hits.map((h) => h.itunes_track_id));
        const mapped = hits.map((hit) =>
          mapFreqblogHit(hit, previewMap.get(hit.itunes_track_id) ?? null)
        );
        freqblogResults = await ensureSongHitPreviews(mapped);
      }
    } catch {
      /* supplement with iTunes below */
    }
  }

  const itunesResults = await ensureSongHitPreviews((await searchItunes(q)).map(mapItunesHit));
  if (freqblogResults.length === 0) return itunesResults.slice(0, SEARCH_LIMIT);

  return mergeSongHits(freqblogResults, itunesResults);
}

async function trendingCatalog(): Promise<SongHit[]> {
  const hits = await fetchTrendingItunes(20);
  return ensureSongHitPreviews(hits.map(mapItunesHit));
}

songsRouter.get("/trending", async (c) => {
  try {
    const rows = await persistHits(await trendingCatalog());
    return c.json(rows.map(mapSong));
  } catch {
    return c.json({ error: "Trending songs unavailable." }, 502);
  }
});

songsRouter.get("/search", async (c) => {
  const q = (c.req.query("q") ?? "").trim();
  const supabase = getSupabase();

  if (q.length >= 1) {
    try {
      const rows = await persistHits(await searchCatalog(q));
      if (rows.length > 0) return c.json(rows.map(mapSong));
    } catch {
      return c.json({ error: "Song search unavailable." }, 502);
    }
  }

  let query = supabase
    .from("songs")
    .select("*")
    .not("preview_url", "is", null)
    .neq("preview_url", "")
    .order("title")
    .limit(20);
  const localQ = q.toLowerCase();
  if (localQ) {
    query = query.or(`title.ilike.%${localQ}%,artist.ilike.%${localQ}%`);
  }

  const { data: rows, error } = await query;
  if (error) return c.json({ error: "Search failed." }, 500);

  return c.json((rows ?? []).map(mapSong));
});

songsRouter.get("/:id", async (c) => {
  const supabase = getSupabase();
  const { data: row, error } = await supabase.from("songs").select("*").eq("id", c.req.param("id")).maybeSingle();

  if (error || !row) return c.json({ error: "Song not found." }, 404);
  return c.json(mapSong(row));
});
