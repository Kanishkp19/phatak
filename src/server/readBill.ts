import "server-only";

import { z } from "zod";

import { costOf } from "@/lib/billCost";
import type { Spending } from "@/lib/budget";
import { toPaise } from "@/lib/money";

import { readPicture } from "./documents";
import { sortPayment } from "./sortPayment";

const MAX_RUPEES = 9_999_999;
const MAX_NAME = 60;
const NAMED_ITEMS = 3;

const SCHEMA = {
  type: "object",
  properties: {
    shop_name: { type: "string", description: "Name of the shop or business, exactly as printed" },
    bill_total: { type: "number", description: "What the goods cost in all, after discount and tax, in INR. Labelled Total, Grand Total, Net Amount, कुल or similar" },
    cash_given: { type: "number", description: "Cash the customer handed over, if printed. Labelled Cash, Tendered, Received, नकद दिया or similar" },
    change_returned: { type: "number", description: "Change given back to the customer, if printed. Labelled Change, Balance returned, वापस or similar" },
    items: { type: "array", description: "One entry per product row", items: { type: "object", properties: { name: { type: "string", description: "Product name" } } } },
  },
};

const shape = z.object({
  shop_name: z.string().nullish(),
  bill_total: z.number().nullish(),
  cash_given: z.number().nullish(),
  change_returned: z.number().nullish(),
  items: z.array(z.object({ name: z.string().nullish() })).nullish(),
});

/**
 * Turns a photo of a bill into one spending item for the person to check.
 * @param picture a JPG or PNG of the bill
 * @returns one item, or none when the picture shows no total
 * @throws if Sarvam cannot read the picture
 */
export async function readBill(picture: File): Promise<Spending[]> {
  const bill = await readPicture(picture, SCHEMA, shape);
  const total = costOf(bill);
  const paise = total > 0 && total <= MAX_RUPEES ? toPaise(total.toFixed(2)) : null;
  if (!paise) return [];
  const bought = (bill.items ?? []).flatMap(({ name }) => (name ? [name] : [])).slice(0, NAMED_ITEMS).join(", ");
  const what = (bill.shop_name?.trim() || bought).slice(0, MAX_NAME);
  // The amount is still useful if sorting fails, so the person picks the budget then.
  const category = what ? await sortPayment(bought ? `${what} (sold: ${bought})` : what, null).catch(() => null) : null;
  return [{ what, category, paise }];
}
