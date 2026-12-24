import { listenReply } from "@/lib/contracts";
import { guarded } from "@/server/handle";
import { hear } from "@/server/sarvam";

const MAX_AUDIO_BYTES = 2_000_000;
const MAX_FORM_BYTES = MAX_AUDIO_BYTES + 10_000;

/** Turns a short recording into text, using Saaras. The recording is not stored. */
export function POST(request: Request): Promise<Response> {
  return guarded("listen", request, async () => {
    if (Number(request.headers.get("content-length") ?? Infinity) > MAX_FORM_BYTES) throw new SyntaxError("Audio too large");
    const audio = (await request.formData()).get("audio");
    if (!(audio instanceof File) || !audio.size || audio.size > MAX_AUDIO_BYTES || !audio.type.startsWith("audio/")) {
      throw new SyntaxError("Not a usable recording");
    }
    return Response.json(listenReply.parse({ text: await hear(audio) }));
  });
}
