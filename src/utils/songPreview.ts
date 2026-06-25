import type { Song } from "../types/pulse";

export function isPlayableSong(song: Song | null | undefined): song is Song & { previewUrl: string } {
  return Boolean(song?.previewUrl);
}

export function filterPlayableSongs(songs: Song[]): Song[] {
  return songs.filter(isPlayableSong);
}
