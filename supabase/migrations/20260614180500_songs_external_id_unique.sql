-- Deduplicate catalog songs resolved from FreqBlog (ISRC / iTunes id stored in spotify_id)
CREATE UNIQUE INDEX IF NOT EXISTS songs_spotify_id_key ON songs (spotify_id) WHERE spotify_id IS NOT NULL;
