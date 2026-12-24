import type { BudgetState, Payment } from "./budget";
import type { Category } from "./categories";
import { rupees } from "./money";

const SPENT: [string, Category, number][] = [
  ["Green Leaf Rent", "rent", 12000], ["Daily Fresh Mart", "groceries", 4350], ["Biryani Junction", "eatingOut", 1650],
  ["Third Wave Tiffins", "eatingOut", 3200], ["City Cabs", "travel", 1150], ["Star Cinema", "fun", 700],
];

/**
 * Sample budgets for people trying the app. Eating out has ₹150 left.
 * @param now the current time
 */
export function demoState(now: number): BudgetState {
  const payments = SPENT.map(([payee, category, amount], index): Payment => ({
    id: `demo-${index}`, at: now - (index + 1) * 1000, payee, category, paise: rupees(amount), status: "paid", move: null,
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
  };
}
