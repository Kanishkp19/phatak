import { describe, expect, it } from "vitest";

import { costOf } from "./billCost";

describe("costOf", () => {
  it("should use the bill's total", () => {
    expect(costOf({ bill_total: 575, cash_given: 600, change_returned: 25 })).toBe(575);
  });

  it("should take off the change when the cash was read as the total", () => {
    expect(costOf({ bill_total: 600, cash_given: 600, change_returned: 25 })).toBe(575);
  });

  it("should keep the total when exact cash was given", () => {
    expect(costOf({ bill_total: 344.14, cash_given: 344.14, change_returned: 0 })).toBe(344.14);
  });

  it("should be nothing when there is no total", () => {
    expect(costOf({ cash_given: 600 })).toBe(0);
  });
});
