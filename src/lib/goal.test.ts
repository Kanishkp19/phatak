import { describe, expect, it } from "vitest";

import { answerFrom } from "./answer";
import { type BudgetState, EMPTY_STATE, type Payment } from "./budget";
import type { Lookup } from "./contracts";
import { goalProgress, monthFrom, monthName, monthsUntil } from "./goal";
import { LANGUAGES, SCRIPTS } from "./languages";
import { rupees, toGoalPaise, toPaise } from "./money";
import { MONTHS } from "./months";
import { STRINGS } from "./strings";

const NOW = new Date(2026, 11, 26, 12).getTime();
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
let next = 0;
const pay = (payee: string, category: Payment["category"], amount: number, status: Payment["status"], at = NOW - HOUR): Payment => {
  next += 1;
  return { id: `g${next}`, at, payee, category, paise: rupees(amount), status, move: null };
};
const withGoal = (payments: Payment[], by: string | null = "2027-03"): BudgetState => ({
  ...EMPTY_STATE,
  budgets: { rent: rupees(12000), eatingOut: rupees(5000), shopping: rupees(3000), savings: rupees(6000) },
  payments,
  goal: { name: "Goa", targetPaise: rupees(20000), by, startedAt: NOW - 5 * DAY },
});

describe("goalProgress", () => {
  it("should add payments walked away from to money saved", () => {
    const state = withGoal([pay("Shoes", "shopping", 2000, "avoided"), pay("SIP", "savings", 3000, "paid"), pay("Chai", "eatingOut", 50, "paid")]);
    expect(goalProgress(state, NOW)).toMatchObject({ skippedPaise: rupees(2000), savedPaise: rupees(3000), donePaise: rupees(5000), leftPaise: rupees(15000), perMonthPaise: rupees(5000) });
  });

  it("should count walking away from one shop once a day", () => {
    const state = withGoal([pay("Shoes", "shopping", 2000, "avoided", NOW - 3 * HOUR), pay("Shoes", "shopping", 2000, "avoided")]);
    expect(goalProgress(state, NOW)?.donePaise).toBe(rupees(2000));
  });

  it("should count nothing when they walked away and then paid", () => {
    const state = withGoal([pay("Shoes", "shopping", 2000, "avoided", NOW - 3 * HOUR), pay("Shoes", "shopping", 2000, "paid")]);
    expect(goalProgress(state, NOW)?.donePaise).toBe(0);
  });

  it("should ignore anything from before the resolution", () => {
    expect(goalProgress(withGoal([pay("Shoes", "shopping", 2000, "avoided", NOW - 6 * DAY)]), NOW)?.donePaise).toBe(0);
  });

  it("should give no monthly amount without a date or after it has passed", () => {
    expect(goalProgress(withGoal([], null), NOW)?.perMonthPaise).toBeNull();
    expect(goalProgress(withGoal([], "2026-11"), NOW)?.perMonthPaise).toBeNull();
  });

  it("should be null without a resolution", () => {
    expect(goalProgress(EMPTY_STATE, NOW)).toBeNull();
  });
});

describe("months", () => {
  it("should count across the new year", () => {
    expect(monthsUntil("2027-03", NOW)).toBe(3);
    expect(monthName("2027-03", "en")).toBe("March 2027");
  });

  it.each(LANGUAGES)("should name all twelve months in %s", (id) => {
    const names = MONTHS[id].split(" ");
    expect(new Set(names).size).toBe(12);
    for (const name of names) expect(name).toMatch(SCRIPTS[id]);
  });
});

describe("monthFrom", () => {
  it.each([
    ["the next March", 3, 0, 0, "2027-03"],
    ["this month", 12, 0, 0, "2026-12"],
    ["a named year", 6, 2028, 0, "2028-06"],
    ["the end of a year", 0, 2027, 0, "2027-12"],
    ["six months away", 0, 0, 6, "2027-06"],
    ["nothing said", 0, 0, 0, null],
    ["a month already gone", 3, 2026, 0, null],
  ] as const)("should read %s", (_, month, year, away, want) => {
    expect(monthFrom(NOW, month, year, away)).toBe(want);
  });
});

describe("answerFrom", () => {
  const facts = (state: BudgetState) => ({ state, now: NOW, t: STRINGS.en, language: "en" as const });
  const ask = (state: BudgetState, ...lookups: Partial<Lookup>[]) => answerFrom(facts(state), lookups.map((lookup) => ({ kind: "other", category: null, paise: 0, ...lookup })));

  it("should say yes and what will be left", () => {
    expect(ask(withGoal([]), { kind: "afford", category: "shopping", paise: rupees(2000) })).toBe("Yes, ₹2,000 fits. Shopping will have ₹1,000 left. If you skip it, ₹2,000 goes toward Goa.");
  });

  it("should offer another budget before savings", () => {
    expect(ask(withGoal([]), { kind: "afford", category: "shopping", paise: rupees(4000) })).toContain("₹1,000 over, but Eating out can cover it");
  });

  it("should say so when only savings could cover it", () => {
    expect(ask(withGoal([]), { kind: "afford", category: "shopping", paise: rupees(8500) })).toContain("Only your savings could cover it");
  });

  it("should say no when nothing can cover it", () => {
    expect(ask(withGoal([]), { kind: "afford", category: "shopping", paise: rupees(50000) })).toMatch(/^Not this month/);
  });

  it("should never discourage health spending", () => {
    expect(ask(withGoal([]), { kind: "afford", category: "health", paise: rupees(900) })).toBe("Health will be ₹900 over. Some things matter more.");
  });

  it("should leave rent and savings out of the daily amount", () => {
    expect(ask(withGoal([]), { kind: "left" })).toContain("about ₹1,333 a day");
  });

  it("should put the biggest spending first", () => {
    const state = withGoal([pay("Chai", "eatingOut", 50, "paid"), pay("Rent", "rent", 12000, "paid")]);
    expect(ask(state, { kind: "spent" })).toBe("You have spent ₹12,050 this month. Most of it went here. Rent and home: ₹12,000. Eating out: ₹50.");
  });

  it("should answer two questions at once, and say what it can answer otherwise", () => {
    expect(ask(withGoal([]), { kind: "goal" }, { kind: "kept" })).toBe("Goa: ₹0 of ₹20,000. ₹6,667 a month gets you there by March 2027. You decided not to spend ₹0.");
    expect(ask(withGoal([]), { kind: "other" })).toBe(STRINGS.en.askOther);
  });
});

describe("toGoalPaise", () => {
  it("should allow larger amounts than a payment", () => {
    expect(toPaise("1500000")).toBeNull();
    expect(toGoalPaise("1500000")).toBe(rupees(1500000));
  });
});
