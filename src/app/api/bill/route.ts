import { spendReply } from "@/lib/contracts";
import { guarded } from "@/server/handle";
import { readBill } from "@/server/readBill";

const MAX_PICTURE_BYTES = 3_000_000;
const MAX_FORM_BYTES = MAX_PICTURE_BYTES + 10_000;

/** Reads the shop and total off a photo of a bill, using Document AI. Phatak does not store the photo. */
export function POST(request: Request): Promise<Response> {
  return guarded("bill", request, async () => {
    if (Number(request.headers.get("content-length") ?? Infinity) > MAX_FORM_BYTES) throw new SyntaxError("Picture too large");
    const picture = (await request.formData()).get("picture");
    if (!(picture instanceof File) || !picture.size || picture.size > MAX_PICTURE_BYTES || !["image/jpeg", "image/png"].includes(picture.type)) {
      throw new SyntaxError("Not a usable picture");
    }
    return Response.json(spendReply.parse({ items: await readBill(picture) }));
  });
}
