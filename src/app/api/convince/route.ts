import { convinceReply, convinceRequest } from "@/lib/contracts";
import { convince } from "@/server/convince";
import { guarded, readJson } from "@/server/handle";

/** Argues back when a budget has run out, using sarvam-105b. */
export function POST(request: Request): Promise<Response> {
  return guarded("convince", request, async () =>
    Response.json(convinceReply.parse(await convince(await readJson(request, convinceRequest)))));
}
