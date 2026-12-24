import { budgetReply, budgetRequest } from "@/lib/contracts";
import { guarded, readJson } from "@/server/handle";
import { readBudget } from "@/server/readBudget";

/** Turns a spoken or typed budget into amounts, using sarvam-105b. */
export function POST(request: Request): Promise<Response> {
  return guarded("budget", request, async () => {
    const { text } = await readJson(request, budgetRequest);
    return Response.json(budgetReply.parse(await readBudget(text)));
  });
}
