import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { db } from "../db/index.js";
import { mapFreqblogHit, searchFreqblog, fetchItunesPreviewUrls } from "../lib/freqblog.js";
import {
  ensureSongHitPreviews,
  fetchTrendingItunes,
  mapItunesHit,
  searchItunes,
} from "../lib/itunes.js";
import { mapSong } from "../lib/serializers.js";

export const songsRouter = new Hono();

type SongRow = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  cover_color: string;
  preview_url: string | null;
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
  return process.env.FREQBLOG_API_KEY?.trim() || undefined;
}

function findSongByExternalId(externalId: string): SongRow | undefined {
  return db.prepare("SELECT * FROM songs WHERE spotify_id = ?").get(externalId) as SongRow | undefined;
}

function upsertSongFromHit(hit: SongHit): SongRow {
  const existing = findSongByExternalId(hit.externalId);
  if (existing) {
    if (!existing.preview_url && hit.previewUrl) {
      db.prepare("UPDATE songs SET preview_url = ? WHERE id = ?").run(hit.previewUrl, existing.id);
      return { ...existing, preview_url: hit.previewUrl };
    }
    return existing;
  }

  const row: SongRow = {
    id: randomUUID(),
    title: hit.title,
    artist: hit.artist,
    album: hit.album,
    duration: hit.duration,
    cover_color: hit.coverColor,
    preview_url: hit.previewUrl ?? null,
  };

  db.prepare(
    `INSERT INTO songs (id, title, artist, album, duration, cover_color, spotify_id, preview_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    row.id,
    row.title,
    row.artist,
    row.album,
    row.duration,
    row.cover_color,
    hit.externalId,
    row.preview_url
  );

  return row;
}

function persistHits(hits: SongHit[]): SongRow[] {
  return hits.map((hit) => upsertSongFromHit(hit));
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

function searchLocal(q: string): SongRow[] {
  return db
    .prepare(
      `SELECT * FROM songs
       WHERE (preview_url IS NOT NULL AND preview_url != '')
       AND (? = '' OR lower(title) LIKE ? OR lower(artist) LIKE ?)
       ORDER BY title
       LIMIT 20`
    )
    .all(q, `%${q}%`, `%${q}%`) as SongRow[];
}

songsRouter.get("/trending", async (c) => {
  try {
    const hits = await ensureSongHitPreviews((await fetchTrendingItunes(20)).map(mapItunesHit));
    return c.json(persistHits(hits).map(mapSong));
  } catch {
    return c.json({ error: "Trending songs unavailable." }, 502);
  }
});

songsRouter.get("/search", async (c) => {
  const q = (c.req.query("q") ?? "").trim();

  if (q.length >= 1) {
    try {
      const rows = persistHits(await searchCatalog(q));
      if (rows.length > 0) return c.json(rows.map(mapSong));
    } catch {
      return c.json({ error: "Song search unavailable." }, 502);
    }
  }

  return c.json(searchLocal(q.toLowerCase()).map(mapSong));
});

songsRouter.get("/:id", (c) => {
  const row = db.prepare("SELECT * FROM songs WHERE id = ?").get(c.req.param("id")) as SongRow | undefined;

  if (!row) return c.json({ error: "Song not found." }, 404);
  return c.json(mapSong(row));
});
