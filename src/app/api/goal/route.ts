import { goalReply, goalRequest } from "@/lib/contracts";
import { guarded, readJson } from "@/server/handle";
import { readGoal } from "@/server/readGoal";

/** Reads a savings resolution, using sarvam-105b. */
export function POST(request: Request): Promise<Response> {
  return guarded("goal", request, async () => {
    const { text } = await readJson(request, goalRequest);
    return Response.json(goalReply.parse(await readGoal(text)));
  });
}
