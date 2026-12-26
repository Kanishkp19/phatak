import { speakRequest } from "@/lib/contracts";
import type { Language } from "@/lib/languages";
import { guarded, readJson } from "@/server/handle";
import { say } from "@/server/sarvam";

const VOICES: Record<Language, string> = {
  en: "simran_en_conversation", hi: "roopa_hi_companion", bn: "roopa_bn_conversational", ta: "nila_ta_customer", te: "pooja_te_conversation",
  mr: "ishita_mr_conversational", gu: "pooja_gu_conversational", kn: "chaitra_kn_conversation", ml: "nimisha_ml_companion", pa: "anand_pa_conversation",
  od: "rashmita_or_companion",
};

/** Speaks a reply aloud, using Bulbul. */
export function POST(request: Request): Promise<Response> {
  return guarded("speak", request, async () => {
    const { language, text } = await readJson(request, speakRequest);
    return new Response(await say(text, `${language}-IN`, VOICES[language]), { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  });
}
