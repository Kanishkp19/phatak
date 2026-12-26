import "server-only";

import { alike } from "@/lib/alike";
import type { Language } from "@/lib/languages";
import { LOCALES } from "@/lib/locales";
import { reminderLine } from "@/lib/reminderLine";

import { hear, sayAs } from "./sarvam";

/** How much of the consent sentence must be heard. Other speech scores under 0.4. */
const CONSENT_HEARD = 0.6;
/** The copied voice sometimes adds stray sounds, so several are made and the cleanest is kept. */
const TAKES = 3;

type Sound = Uint8Array<ArrayBuffer>;

/**
 * Makes the reminder in the person's own voice, but only if they said the consent sentence in the recording.
 * That stops anyone from copying a voice from a clip they happen to have.
 * @param voice the recording
 * @param readIn the language they read the consent sentence in
 * @param language the language of the reminder
 * @param goal what they are saving for
 * @returns MP3 bytes, or null if the consent sentence was not heard
 * @throws if Sarvam fails
 */
export async function futureYou(voice: File, readIn: Language, language: Language, goal: string): Promise<Sound | null> {
  if (alike(await hear(voice), LOCALES[readIn].strings.futureConsent) < CONSENT_HEARD) return null;
  const line = reminderLine(language, goal);
  const takes = await Promise.allSettled(Array.from({ length: TAKES }, () => take(voice, line, language)));
  const [best] = takes.flatMap((result) => (result.status === "fulfilled" ? [result.value] : [])).sort((a, b) => b.score - a.score);
  if (!best) throw new Error("No reminder could be made");
  return best.sound;
}

/** Makes one version, then listens back to it to see how clean it is. */
async function take(voice: File, line: string, language: Language): Promise<{ sound: Sound; score: number }> {
  const sound = await sayAs(voice, line, `${language}-IN`);
  return { sound, score: alike(await hear(new File([sound], "take.mp3", { type: "audio/mpeg" })), line) };
}
