import { listenReply } from "@/lib/contracts";
import { guarded, readRecording } from "@/server/handle";
import { hear, hearFinal } from "@/server/sarvam";

/** Turns a short recording into text: word for word with Saaras, or with corrections applied by Dictate. The recording is not stored. */
export function POST(request: Request): Promise<Response> {
  return guarded("listen", request, async () => {
    const { audio, form } = await readRecording(request);
    const text = form.get("corrected") ? await hearFinal(audio) : await hear(audio);
    return Response.json(listenReply.parse({ text }));
  });
}
