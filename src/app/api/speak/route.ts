import type { Language } from "@/lib/categories";
import { speakRequest } from "@/lib/contracts";
import { guarded, readJson } from "@/server/handle";
import { say } from "@/server/sarvam";

const VOICES: Record<Language, { code: string; speaker: string }> = {
  en: { code: "en-IN", speaker: "simran_en_conversation" },
  hi: { code: "hi-IN", speaker: "roopa_hi_companion" },
};

/** Speaks a reply aloud, using Bulbul. */
export function POST(request: Request): Promise<Response> {
  return guarded("speak", request, async () => {
    const { language, text } = await readJson(request, speakRequest);
    const { code, speaker } = VOICES[language];
    return new Response(await say(text, code, speaker), { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  });
}
