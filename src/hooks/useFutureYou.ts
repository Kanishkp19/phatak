"use client";

import { useEffect, useState } from "react";

import { useVoice } from "@/hooks/useVoice";
import { api } from "@/lib/api";
import type { Language } from "@/lib/languages";
import { reminderLine } from "@/lib/reminderLine";
import { toWav } from "@/lib/toWav";
import { forgetVoice, type KeptVoice, keepVoice, loadVoice } from "@/lib/voiceStore";

/**
 * The person's own voice, reminding them of their resolution. It is made once, then played from this phone.
 * @param language the language of the reminder
 * @param goal what they are saving for, if anything
 */
export function useFutureYou(language: Language, goal: string | undefined) {
  const [kept, setKept] = useState<KeptVoice | null>(null);
  const voice = useVoice();
  const line = goal ? reminderLine(language, goal) : "";

  useEffect(() => {
    let current = true;
    void loadVoice().then((found) => { if (current) setKept(found); });
    return () => { current = false; };
  }, []);

  async function remake(recording: Blob, readIn: Language): Promise<Blob | null> {
    const reminder = await api.future(recording, readIn, language, goal ?? "");
    if (!reminder) return null;
    const next = { voice: recording, readIn, line, reminder };
    await keepVoice(next);
    setKept(next);
    return reminder;
  }

  /**
   * Makes the reminder from a new recording.
   * @returns whether the consent sentence was heard
   * @throws if Sarvam does not answer
   */
  async function make(clip: Blob): Promise<boolean> {
    return (await remake(await toWav(clip), language)) !== null;
  }

  /** A new language or resolution needs a new reminder. If that fails, the usual voice says it. */
  async function find({ voice: recording, readIn, line: made, reminder }: KeptVoice): Promise<Blob> {
    if (made === line) return reminder;
    return (await remake(recording, readIn).catch(() => null)) ?? api.speak(language, line);
  }

  async function forget() {
    voice.silence();
    await forgetVoice();
    setKept(null);
  }

  return { ready: kept !== null && line !== "", line, make, forget, silence: voice.silence, play: () => { if (kept) void voice.play(() => find(kept)); } };
}
