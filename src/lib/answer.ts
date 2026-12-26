import { type BudgetState, checkPayment, daysLeft, leftIn, limitFor, monthPayments, spentIn } from "./budget";
import { ALWAYS_OPEN, CATEGORY_IDS, CATEGORY_NAMES, type Category, PROTECTED } from "./categories";
import type { Lookup } from "./contracts";
import { goalProgress, monthName } from "./goal";
import type { Language } from "./languages";
import { formatRupees, rupees } from "./money";
import { fill, type Strings } from "./strings";

const ONE_RUPEE = rupees(1);
const TOP = 2;

type Facts = { state: BudgetState; now: number; t: Strings; language: Language };

const wholeRupees = (paise: number) => Math.floor(paise / ONE_RUPEE) * ONE_RUPEE;
const perDay = (paise: number, now: number) => formatRupees(wholeRupees(Math.max(0, paise) / daysLeft(now)));

function totalLeft({ state, now, t }: Facts): string {
  const left = CATEGORY_IDS.reduce((sum, id) => sum + leftIn(state, id, now), 0);
  // Rent, bills, health and savings are spoken for, so they do not count as money for the day.
  const free = CATEGORY_IDS.filter((id) => !PROTECTED.includes(id) && id !== "savings").reduce((sum, id) => sum + leftIn(state, id, now), 0);
  return `${fill(t.askTotal, { left: formatRupees(left) })} ${fill(t.askFree, { day: perDay(Math.min(free, left), now) })}`;
}

function left(facts: Facts, category: Category | null): string {
  const { state, now, t, language } = facts;
  if (!category) return totalLeft(facts);
  const name = CATEGORY_NAMES[language][category];
  const leftPaise = leftIn(state, category, now);
  if (leftPaise < 0) return fill(t.nowOver, { name, over: formatRupees(-leftPaise) });
  if (!limitFor(state, category, now)) return fill(t.askNoBudget, { name });
  return fill(t.askLeft, { name, left: formatRupees(leftPaise), day: perDay(leftPaise, now) });
}

function afford(facts: Facts, category: Category | null, paise: number): string {
  const { state, now, t, language } = facts;
  if (!category || !paise) return left(facts, category);
  const names = CATEGORY_NAMES[language];
  const { open, afterPaise, overPaise, sources } = checkPayment(state, category, paise, now);
  const [name, amount, over] = [names[category], formatRupees(paise), formatRupees(overPaise)];
  if (ALWAYS_OPEN.includes(category) && overPaise) return fill(t.goOver, { name, over });
  const skip = state.goal && !PROTECTED.includes(category) && category !== "savings" ? ` ${fill(t.askSkip, { amount, goal: state.goal.name })}` : "";
  if (open) return fill(t.askYes, { amount, name, left: formatRupees(afterPaise) }) + skip;
  // Savings are the last resort: a budget app should not suggest spending them first.
  const source = sources.find(({ category: id }) => id !== "savings") ?? sources[0];
  if (!source) return fill(t.askNo, { name, over }) + skip;
  if (source.category === "savings") return fill(t.askSavings, { name, over }) + skip;
  return fill(t.askCovered, { name, over, from: names[source.category] }) + skip;
}

function spent({ state, now, t, language }: Facts, category: Category | null): string {
  const names = CATEGORY_NAMES[language];
  if (category) return fill(t.askSpentOn, { name: names[category], amount: formatRupees(spentIn(state, category, now)) });
  const rows = CATEGORY_IDS.map((id) => ({ id, paise: spentIn(state, id, now) })).filter(({ paise }) => paise > 0).sort((a, b) => b.paise - a.paise);
  if (!rows.length) return t.askNothing;
  const all = formatRupees(rows.reduce((sum, { paise }) => sum + paise, 0));
  return `${fill(t.askSpent, { all })} ${rows.slice(0, TOP).map(({ id, paise }) => `${names[id]}: ${formatRupees(paise)}.`).join(" ")}`;
}

function goal({ state, now, t, language }: Facts): string {
  const progress = goalProgress(state, now);
  if (!state.goal || !progress) return t.askNoGoal;
  const sum = `${state.goal.name}: ${fill(t.goalSum, { done: formatRupees(progress.donePaise), target: formatRupees(state.goal.targetPaise) })}.`;
  if (!progress.perMonthPaise || !state.goal.by) return sum;
  return `${sum} ${fill(t.goalPace, { amount: formatRupees(progress.perMonthPaise), month: monthName(state.goal.by, language) })}`;
}

function kept({ state, now, t }: Facts): string {
  const paise = monthPayments(state, now).filter(({ status }) => status === "avoided").reduce((sum, payment) => sum + payment.paise, 0);
  return fill(t.kept, { n: formatRupees(paise) });
}

/**
 * Answers a money question. Sarvam decides what to look up; every number here comes from the saved budget.
 * @param facts the saved budget, the time and the language
 * @param lookups what the question needs, in order
 * @returns one or more sentences to show and speak
 */
export function answerFrom(facts: Facts, lookups: Lookup[]): string {
  const sentences = lookups.map(({ kind, category, paise }) => ({
    afford: () => afford(facts, category, paise),
    left: () => left(facts, category),
    spent: () => spent(facts, category),
    goal: () => goal(facts),
    kept: () => kept(facts),
    other: () => "",
  })[kind]());
  return [...new Set(sentences)].filter(Boolean).join(" ") || facts.t.askOther;
}
