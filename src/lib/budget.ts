import { z } from "zod";

import { ALWAYS_OPEN, CATEGORY_IDS, type Category, PROTECTED } from "./categories";

const paise = z.number().int().nonnegative();
const category = z.enum(CATEGORY_IDS);

/**
 * paid and unsure count as spent. cancelled means it failed or was called off after sending.
 * avoided means the person stopped at the closed barrier.
 */
const paymentSchema = z.object({
  id: z.string(),
  at: z.number(),
  payee: z.string(),
  category,
  paise: paise.positive(),
  status: z.enum(["paid", "unsure", "cancelled", "avoided"]),
  /** Where the missing money came from, when the budget was short. */
  move: z.object({ from: category, paise: paise.positive() }).nullable(),
  /** Typed or spoken in, not sent through Phatak. */
  byHand: z.literal(true).optional(),
});

/** A savings resolution. by is a month such as "2027-03". */
const goalSchema = z.object({ name: z.string().min(1), targetPaise: paise.positive(), by: z.string().regex(/^\d{4}-\d{2}$/).nullable(), startedAt: z.number() });

export const budgetStateSchema = z.object({
  version: z.literal(1),
  incomePaise: paise,
  budgets: z.partialRecord(category, paise),
  payments: z.array(paymentSchema),
  /** UPI ID to the category the person chose for it. */
  remembered: z.record(z.string(), category),
  goal: goalSchema.optional(),
});

export type Payment = z.infer<typeof paymentSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type BudgetState = z.infer<typeof budgetStateSchema>;
export type Budgets = BudgetState["budgets"];
/** Something already paid for, before the person has checked it. */
export type Spending = { what: string; category: Category | null; paise: number };
export type Source = { category: Category; leftPaise: number };
export type Check = { open: boolean; leftPaise: number; afterPaise: number; overPaise: number; sources: Source[] };

export const EMPTY_STATE: BudgetState = { version: 1, incomePaise: 0, budgets: {}, payments: [], remembered: {} };

function sameMonth(a: number, b: number): boolean {
  const [x, y] = [new Date(a), new Date(b)];
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth();
}

function counts(payment: Payment): boolean {
  return payment.status === "paid" || payment.status === "unsure";
}

/** @returns this month's payments, newest first */
export function monthPayments(state: BudgetState, now: number): Payment[] {
  return state.payments.filter((payment) => sameMonth(payment.at, now)).sort((a, b) => b.at - a.at);
}

/** @returns this month's limit for a category, after money moved in and out */
export function limitFor(state: BudgetState, wanted: Category, now: number): number {
  return monthPayments(state, now).filter(counts).reduce((limit, { move, category: into }) => {
    if (!move) return limit;
    return limit + (into === wanted ? move.paise : 0) - (move.from === wanted ? move.paise : 0);
  }, state.budgets[wanted] ?? 0);
}

/** @returns this month's spending in a category */
export function spentIn(state: BudgetState, wanted: Category, now: number): number {
  return monthPayments(state, now)
    .filter((payment) => counts(payment) && payment.category === wanted)
    .reduce((sum, payment) => sum + payment.paise, 0);
}

/** @returns what is left in a category this month; negative when overspent */
export function leftIn(state: BudgetState, wanted: Category, now: number): number {
  return limitFor(state, wanted, now) - spentIn(state, wanted, now);
}

/**
 * Decides whether the barrier opens. This is plain arithmetic; AI is never involved.
 * @param state the saved budgets and payments
 * @param wanted the category being paid from
 * @param amountPaise the payment
 * @param now the current time
 * @returns the decision, and which budgets could cover a shortfall
 */
export function checkPayment(state: BudgetState, wanted: Category, amountPaise: number, now: number): Check {
  const leftPaise = leftIn(state, wanted, now);
  const afterPaise = leftPaise - amountPaise;
  const overPaise = Math.min(amountPaise, Math.max(0, -afterPaise));
  const sources = CATEGORY_IDS
    .filter((id) => id !== wanted && !PROTECTED.includes(id))
    .map((id) => ({ category: id, leftPaise: leftIn(state, id, now) }))
    .filter((source) => overPaise > 0 && source.leftPaise >= overPaise)
    // Savings come last: a budget app should not suggest spending them first.
    .sort((a, b) => Number(a.category === "savings") - Number(b.category === "savings") || b.leftPaise - a.leftPaise);
  return { open: overPaise === 0 || ALWAYS_OPEN.includes(wanted), leftPaise, afterPaise, overPaise, sources };
}

/**
 * Adds a payment.
 * @throws if its move takes more than the source has left, or from a protected budget
 */
export function addPayment(state: BudgetState, payment: Payment): BudgetState {
  const { move } = payment;
  if (move && counts(payment)) {
    const allowed = move.from !== payment.category && !PROTECTED.includes(move.from)
      && leftIn(state, move.from, payment.at) >= move.paise;
    if (!allowed) throw new Error(`Cannot move money from ${move.from}`);
  }
  return { ...state, payments: [...state.payments, paymentSchema.parse(payment)] };
}

/** Removes spending that was added by hand. Payments sent through Phatak stay in the history. */
export function removeByHand(state: BudgetState, id: string): BudgetState {
  return { ...state, payments: state.payments.filter((payment) => payment.id !== id || !payment.byHand) };
}

/** Records what happened. Cancelling also undoes any money moved for that payment. */
export function setStatus(state: BudgetState, id: string, status: Payment["status"]): BudgetState {
  return { ...state, payments: state.payments.map((payment) => (payment.id === id ? { ...payment, status } : payment)) };
}

/** @returns days left in the month, counting today */
export function daysLeft(now: number): number {
  const today = new Date(now);
  return new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() - today.getDate() + 1;
}
