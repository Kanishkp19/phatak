import { describe, expect, it } from "vitest";

import { addPayment, type BudgetState, checkPayment, daysLeft, EMPTY_STATE, leftIn, type Payment, removeByHand, setStatus } from "./budget";
import type { Category } from "./categories";
import { rupees } from "./money";

const NOW = new Date(2026, 11, 25, 12).getTime();
const base: BudgetState = {
  ...EMPTY_STATE,
  incomePaise: rupees(40000),
  budgets: { rent: rupees(12000), eatingOut: rupees(5000), fun: rupees(2000), savings: rupees(3000), groceries: 0 },
};
let next = 0;
function pay(category: Category, amount: number, extra: Partial<Payment> = {}): Payment {
  next += 1;
  return { id: `p${next}`, at: NOW, payee: "Shop", category, paise: rupees(amount), status: "paid", move: null, ...extra };
}
const spent = addPayment(base, pay("eatingOut", 4700));

describe("checkPayment", () => {
  it.each([
    // state, category, paise, opens, over
    ["well inside", base, "eatingOut", rupees(100), true, 0],
    ["exactly the limit", base, "eatingOut", rupees(5000), true, 0],
    ["one paisa over", base, "eatingOut", rupees(5000) + 1, false, 1],
    ["one rupee over", base, "eatingOut", rupees(5001), false, rupees(1)],
    ["exactly what is left", spent, "eatingOut", rupees(300), true, 0],
    ["a little over what is left", spent, "eatingOut", rupees(600), false, rupees(300)],
    ["smallest amount", base, "fun", 1, true, 0],
    ["very large", base, "fun", rupees(999999), false, rupees(997999)],
    ["budget of zero", base, "groceries", rupees(50), false, rupees(50)],
    ["no budget set", base, "travel", rupees(50), false, rupees(50)],
    ["health over budget still opens", base, "health", rupees(900), true, rupees(900)],
    ["rent inside", base, "rent", rupees(12000), true, 0],
  ] as const)("%s", (_, state, category, paise, open, over) => {
    expect(checkPayment(state, category, paise, NOW)).toMatchObject({ open, overPaise: over });
  });

  it("should offer only budgets that can cover the shortfall, savings last, never protected ones", () => {
    const ids = (amount: number) => checkPayment(spent, "eatingOut", rupees(amount), NOW).sources.map((s) => s.category);
    expect(ids(600)).toEqual(["fun", "savings"]);
    expect(ids(2800)).toEqual(["savings"]);
    expect(ids(9000)).toEqual([]);
    expect(ids(300)).toEqual([]);
  });

  it("should not count earlier overspending again as part of this payment", () => {
    const overspent = addPayment(base, pay("fun", 2500));
    expect(checkPayment(overspent, "fun", rupees(100), NOW).overPaise).toBe(rupees(100));
  });
});

describe("months and outcomes", () => {
  it("should start fresh in a new month and ignore last month", () => {
    const nextMonth = new Date(2027, 0, 1).getTime();
    expect(leftIn(spent, "eatingOut", nextMonth)).toBe(rupees(5000));
    expect(leftIn(spent, "eatingOut", new Date(2026, 11, 31, 23, 59).getTime())).toBe(rupees(300));
  });
  it("should count unsure payments but not cancelled or avoided ones", () => {
    const left = (status: Payment["status"]) => leftIn(addPayment(base, pay("fun", 500, { status })), "fun", NOW);
    expect([left("paid"), left("unsure"), left("cancelled"), left("avoided")]).toEqual([1500, 1500, 2000, 2000].map(rupees));
  });
  it("should count days left including today", () => {
    expect([daysLeft(NOW), daysLeft(new Date(2026, 11, 31).getTime()), daysLeft(new Date(2028, 1, 1).getTime())]).toEqual([7, 1, 29]);
  });
});

describe("moving money", () => {
  const moved = pay("eatingOut", 600, { move: { from: "savings", paise: rupees(300) } });

  it("should take the shortfall from the other budget", () => {
    const state = addPayment(spent, moved);
    expect([leftIn(state, "eatingOut", NOW), leftIn(state, "savings", NOW)]).toEqual([0, rupees(2700)]);
  });
  it("should give the money back when the payment fails", () => {
    const state = setStatus(addPayment(spent, moved), moved.id, "cancelled");
    expect([leftIn(state, "eatingOut", NOW), leftIn(state, "savings", NOW)]).toEqual([rupees(300), rupees(3000)]);
  });
  it("should refuse to take more than a budget has, or from rent", () => {
    expect(() => addPayment(spent, { ...moved, move: { from: "fun", paise: rupees(2001) } })).toThrow();
    expect(() => addPayment(spent, { ...moved, move: { from: "rent", paise: rupees(1) } })).toThrow();
  });
});

describe("spending added by hand", () => {
  const spent = addPayment(addPayment(EMPTY_STATE, pay("travel", 200, { id: "auto", byHand: true })), pay("travel", 50, { id: "scan" }));

  it("should count like any other payment", () => {
    expect(leftIn(spent, "travel", NOW)).toBe(-rupees(250));
  });

  it("should be removable, while scanned payments are kept", () => {
    expect(leftIn(removeByHand(spent, "auto"), "travel", NOW)).toBe(-rupees(50));
    expect(removeByHand(spent, "scan").payments).toHaveLength(2);
  });
});
