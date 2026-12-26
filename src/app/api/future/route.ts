import { futureRequest } from "@/lib/contracts";
import { futureYou } from "@/server/futureYou";
import { guarded, readRecording } from "@/server/handle";

const NO_CONSENT = 204;

/** Makes a reminder in the person's own voice. Neither the recording nor the reminder is stored here. */
export function POST(request: Request): Promise<Response> {
  return guarded("future", request, async () => {
    const { audio, form } = await readRecording(request);
    const { readIn, language, goal } = futureRequest.parse(Object.fromEntries(["readIn", "language", "goal"].map((name) => [name, form.get(name)])));
    const sound = await futureYou(audio, readIn, language, goal);
    if (!sound) return new Response(null, { status: NO_CONSENT });
    return new Response(sound, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  });
}
