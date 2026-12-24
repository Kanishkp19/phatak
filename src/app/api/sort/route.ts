import { sortReply, sortRequest } from "@/lib/contracts";
import { guarded, readJson } from "@/server/handle";
import { sortPayment } from "@/server/sortPayment";

/** Suggests a category for a payee, using Sarvam Prism. */
export function POST(request: Request): Promise<Response> {
  return guarded("sort", request, async () => {
    const { payee, shopCode } = await readJson(request, sortRequest);
    return Response.json(sortReply.parse({ category: await sortPayment(payee, shopCode) }));
  });
}
