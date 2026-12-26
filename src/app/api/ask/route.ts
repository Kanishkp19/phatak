import { askReply, askRequest } from "@/lib/contracts";
import { guarded, readJson } from "@/server/handle";
import { readQuestion } from "@/server/readQuestion";

/** Works out what a money question needs, using sarvam-105b. The phone looks up the numbers. */
export function POST(request: Request): Promise<Response> {
  return guarded("ask", request, async () => {
    const { text, before } = await readJson(request, askRequest);
    return Response.json(askReply.parse(await readQuestion(text, before)));
  });
}
