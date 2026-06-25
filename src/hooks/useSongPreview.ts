import { useCallback, useEffect, useRef, useState } from "react";

type Listener = (url: string | null) => void;
const listeners = new Set<Listener>();
let currentPreviewUrl: string | null = null;
let globalAudio: HTMLAudioElement | null = null;

function notify(url: string | null) {
  currentPreviewUrl = url;
  listeners.forEach((listener) => listener(url));
}

function stopGlobalAudio() {
  if (globalAudio) {
    globalAudio.pause();
    globalAudio.currentTime = 0;
    globalAudio = null;
  }
  notify(null);
}

export function useSongPreview(previewUrl?: string | null) {
  const [playing, setPlaying] = useState(currentPreviewUrl === previewUrl);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const listener: Listener = (url) => setPlaying(url === previewUrl);
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, [previewUrl]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (globalAudio) {
      globalAudio.pause();
      globalAudio.currentTime = 0;
      globalAudio = null;
    }
    notify(null);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const toggle = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (!previewUrl) return;

      if (playing) {
        stop();
        return;
      }

      stopGlobalAudio();

      const audio = new Audio(previewUrl);
      audioRef.current = audio;
      globalAudio = audio;
      notify(previewUrl);

      audio.onended = () => stop();
      audio.onerror = () => stop();
      audio.play().catch(() => stop());
    },
    [previewUrl, playing, stop]
  );

  return { playing, canPlay: Boolean(previewUrl), toggle };
}
