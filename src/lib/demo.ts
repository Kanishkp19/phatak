import type { BudgetState, Payment } from "./budget";
import type { Category } from "./categories";
import { monthAhead } from "./goal";
import { rupees } from "./money";

const MONTHS_TO_GOAL = 3;
const SPENT: [string, Category, number][] = [
  ["Green Leaf Rent", "rent", 12000], ["Daily Fresh Mart", "groceries", 4350], ["Biryani Junction", "eatingOut", 1650],
  ["Third Wave Tiffins", "eatingOut", 3200], ["City Cabs", "travel", 1150], ["Star Cinema", "fun", 700],
];

const SKIPPED: [string, Category, number][] = [["Sneaker Street", "shopping", 2499], ["Midnight Pizza", "eatingOut", 640]];

/**
 * Sample budgets for people trying the app. Eating out has ₹150 left.
 * @param now the current time
 * @param goalName what the sample resolution is called
 */
export function demoState(now: number, goalName = "Goa"): BudgetState {
  const all = [...SPENT.map((row) => [...row, "paid"] as const), ...SKIPPED.map((row) => [...row, "avoided"] as const)];
  const payments = all.map(([payee, category, amount, status], index): Payment => ({
    id: `demo-${index}`, at: now - (index + 1) * 1000, payee, category, paise: rupees(amount), status, move: null,
  }));
  return {
    version: 1,
    incomePaise: rupees(40000),
    budgets: {
      rent: rupees(12000), groceries: rupees(6000), eatingOut: rupees(5000), travel: rupees(2500), bills: rupees(2000),
      fun: rupees(2000), savings: rupees(6000),
    },
    payments,
    remembered: {},
    goal: { name: goalName, targetPaise: rupees(20000), by: monthAhead(now, MONTHS_TO_GOAL), startedAt: now - all.length * 1000 },
  };
}
