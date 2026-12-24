import { describe, expect, it } from "vitest";

import { checkPayment } from "./budget";
import { demoState } from "./demo";
import { DEMO_CODES } from "./draft";
import { fill, STRINGS, type Strings } from "./strings";
import { parseUpiLink } from "./upiLink";

const gaps = (phrase: string) => [...phrase.matchAll(/\{\w+\}/g)].map(String).sort();

describe("strings", () => {
  it("should fill gaps and leave unknown ones visible", () => {
    expect(fill("{a} of {b}", { a: 1 })).toBe("1 of {b}");
  });

  it("should use the same gaps in both languages", () => {
    for (const key of Object.keys(STRINGS.en) as (keyof Strings)[]) {
      const [en, hi] = [STRINGS.en[key], STRINGS.hi[key]];
      if (typeof en === "string" && typeof hi === "string") expect(gaps(hi), key).toEqual(gaps(en));
    }
  });
});

describe("demo", () => {
  it("should stop the first shop and let the second through", () => {
    const now = new Date(2026, 11, 25, 12).getTime();
    const [chaat, metro] = DEMO_CODES.map((code) => parseUpiLink(code)?.amountPaise ?? 0);
    expect(checkPayment(demoState(now), "eatingOut", chaat, now)).toMatchObject({ open: false, overPaise: 30000 });
    expect(checkPayment(demoState(now), "travel", metro, now).open).toBe(true);
  });
});
