import type { BudgetState, Payment } from "./budget";
import type { Language } from "./languages";
import { rupees } from "./money";
import { MONTHS } from "./months";

const MONTHS_IN_YEAR = 12;
const ONE_RUPEE = rupees(1);

export type Progress = { savedPaise: number; skippedPaise: number; donePaise: number; leftPaise: number; share: number; perMonthPaise: number | null };

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** Walking away twice from one shop in a day counts once, and not at all if the person then paid. */
function isLastWord(payment: Payment, all: Payment[]): boolean {
  return !all.some((other) => other.at > payment.at && other.payee === payment.payee && other.status !== "cancelled" && sameDay(other.at, payment.at));
}

const total = (payments: Payment[]) => payments.reduce((sum, { paise }) => sum + paise, 0);

/** @returns whole months from now until a month such as "2027-03"; negative once it has passed */
export function monthsUntil(by: string, now: number): number {
  const [year, month] = by.split("-").map(Number);
  const today = new Date(now);
  return (year - today.getFullYear()) * MONTHS_IN_YEAR + month - 1 - today.getMonth();
}

/**
 * How far along the resolution is. It counts payments the person walked away from and money they put into savings.
 * @param state the saved budgets, payments and resolution
 * @param now the current time
 * @returns the sums, or null when no resolution is set
 */
export function goalProgress({ goal, payments }: BudgetState, now: number): Progress | null {
  if (!goal) return null;
  const since = payments.filter(({ at }) => at >= goal.startedAt);
  const savedPaise = total(since.filter(({ category, status }) => category === "savings" && (status === "paid" || status === "unsure")));
  const skippedPaise = total(since.filter((payment) => payment.status === "avoided" && isLastWord(payment, since)));
  const donePaise = savedPaise + skippedPaise;
  const leftPaise = Math.max(0, goal.targetPaise - donePaise);
  const months = goal.by ? monthsUntil(goal.by, now) : -1;
  const perMonthPaise = months >= 0 && leftPaise > 0 ? Math.ceil(leftPaise / Math.max(1, months) / ONE_RUPEE) * ONE_RUPEE : null;
  return { savedPaise, skippedPaise, donePaise, leftPaise, share: Math.min(1, donePaise / goal.targetPaise), perMonthPaise };
}

/** @returns a month such as "2027-03", counted from now */
export function monthAhead(now: number, ahead: number): string {
  const today = new Date(now);
  const month = new Date(today.getFullYear(), today.getMonth() + ahead, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
}

const MAX_MONTHS = 120;

/**
 * Turns what someone said into a month. Sarvam only reads the words; the date is worked out here.
 * @param now the current time
 * @param month 1 to 12, or 0 if they named none
 * @param year such as 2027, or 0 if they named none
 * @param monthsFromNow for "in six months", or 0
 * @returns a month such as "2027-03", or null if none was said or it has passed
 */
export function monthFrom(now: number, month: number, year: number, monthsFromNow: number): string | null {
  if (monthsFromNow > 0) return monthAhead(now, Math.min(monthsFromNow, MAX_MONTHS));
  if (!month && !year) return null;
  const today = new Date(now);
  const wanted = month || MONTHS_IN_YEAR;
  const ahead = year
    ? (year - today.getFullYear()) * MONTHS_IN_YEAR + wanted - 1 - today.getMonth()
    : (wanted - 1 - today.getMonth() + MONTHS_IN_YEAR) % MONTHS_IN_YEAR;
  return ahead >= 0 && ahead <= MAX_MONTHS ? monthAhead(now, ahead) : null;
}

/** @returns "2027-03" as words, such as "March 2027" */
export function monthName(by: string, language: Language): string {
  const [year, month] = by.split("-").map(Number);
  return `${MONTHS[language].split(" ")[month - 1]} ${year}`;
}
