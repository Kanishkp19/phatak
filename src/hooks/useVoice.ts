"use client";

import { useEffect, useRef } from "react";

import { api } from "@/lib/api";
import type { Language } from "@/lib/categories";

/** Speaks replies aloud. The words are always on screen too, so a failure here is harmless. */
export function useVoice() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef("");
  const turn = useRef(0);

  function silence() {
    turn.current += 1;
    audio.current?.pause();
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
  }

  useEffect(() => silence, []);

  async function play(find: () => Promise<Blob>) {
    silence();
    const mine = turn.current;
    try {
      const sound = await find();
      if (mine !== turn.current) return;
      url.current = URL.createObjectURL(sound);
      audio.current = new Audio(url.current);
      await audio.current.play();
    } catch {
      // The browser blocked sound or Sarvam is busy. "Hear it again" lets the person retry.
    }
  }

  const speak = (language: Language, text: string) => play(() => api.speak(language, text));

  return { speak, play, silence };
}
