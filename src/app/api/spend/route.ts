import { spendReply, spendRequest } from "@/lib/contracts";
import { guarded, readJson } from "@/server/handle";
import { readSpending } from "@/server/readSpending";

/** Turns spoken or typed spending into items, using sarvam-105b. */
export function POST(request: Request): Promise<Response> {
  return guarded("spend", request, async () => {
    const { text } = await readJson(request, spendRequest);
    return Response.json(spendReply.parse({ items: await readSpending(text) }));
  });
}
