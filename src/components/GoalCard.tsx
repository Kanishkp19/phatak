import type { BudgetState } from "@/lib/budget";
import { goalProgress, monthName } from "@/lib/goal";
import type { Language } from "@/lib/languages";
import { formatRupees } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";

const PERCENT = 100;

type Props = { t: Strings; language: Language; state: BudgetState; now: number; onOpen: () => void };

/** What the person is saving for, and how close they are. Without one, a way to start. */
export function GoalCard({ t, language, state, now, onOpen }: Props) {
  const progress = goalProgress(state, now);
  if (!state.goal || !progress) return <button type="button" className="button-plain" onClick={onOpen}>{t.goalStart}</button>;
  const { name, targetPaise, by } = state.goal;
  return (
    <button type="button" onClick={onOpen} className="grid gap-2 rounded-2xl border-2 border-ink bg-white p-4 text-left">
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="title text-2xl">{name}</span>
        <span className="font-bold tabular-nums">{fill(t.goalSum, { done: formatRupees(progress.donePaise), target: formatRupees(targetPaise) })}</span>
      </span>
      <span className="block h-4 overflow-hidden rounded-full border-2 border-ink" aria-hidden="true">
        <span className="block h-full bg-marigold" style={{ width: `${progress.share * PERCENT}%` }} />
      </span>
      {progress.skippedPaise > 0 && <span>{fill(t.goalSkipped, { amount: formatRupees(progress.skippedPaise) })}</span>}
      {progress.leftPaise === 0 && <span className="font-bold text-go">{t.goalDone}</span>}
      {by && progress.perMonthPaise && <span>{fill(t.goalPace, { amount: formatRupees(progress.perMonthPaise), month: monthName(by, language) })}</span>}
    </button>
  );
}
