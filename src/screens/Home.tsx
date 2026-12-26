"use client";

import { GoalCard } from "@/components/GoalCard";
import { type BudgetState, daysLeft, leftIn, limitFor, monthPayments, type Payment } from "@/lib/budget";
import { CATEGORY_IDS, CATEGORY_NAMES, type Language } from "@/lib/categories";
import { formatRupees } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";

type Props = {
  t: Strings;
  language: Language;
  state: BudgetState;
  now: number;
  note: string;
  onScan: () => void;
  onSpend: () => void;
  onAsk: () => void;
  onGoal: () => void;
  onFuture: () => void;
  onEdit: () => void;
  onMonth: () => void;
  onConfirm: (payment: Payment) => void;
};

/** What is left this month, and the way in to a payment. */
export function Home({ t, language, state, now, note, onScan, onSpend, onAsk, onGoal, onFuture, onEdit, onMonth, onConfirm }: Props) {
  const rows = CATEGORY_IDS
    .map((id) => ({ id, limit: limitFor(state, id, now), left: leftIn(state, id, now) }))
    .filter(({ limit, left }) => limit > 0 || left < 0);
  const total = rows.reduce((sum, { left }) => sum + left, 0);
  const days = daysLeft(now);
  const waiting = monthPayments(state, now).find((payment) => payment.status === "unsure");

  return (
    <section className="grid gap-6">
      {note && <p role="status" className="rounded-xl bg-ink px-4 py-3 text-paper">{note}</p>}
      {waiting && (
        <button type="button" className="button-plain border-dashed" onClick={() => onConfirm(waiting)}>
          {fill(t.waiting, { amount: formatRupees(waiting.paise), payee: waiting.payee || t.noName })}
        </button>
      )}
      <div>
        <p className="title text-6xl tabular-nums">{formatRupees(total)}</p>
        <p className="text-lg">{t.leftThisMonth}, {days === 1 ? t.lastDay : fill(t.daysLeft, { n: days })}</p>
      </div>
      <GoalCard t={t} language={language} state={state} now={now} onOpen={onGoal} />
      {state.goal && <button type="button" className="button-quiet -mt-4" onClick={onFuture}>{t.futureStart}</button>}
      <button type="button" className="button-plain" onClick={onAsk}>{t.askTitle}</button>
      <ul className="grid gap-4">
        {rows.map(({ id, limit, left }) => (
          <li key={id} className="grid gap-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-bold">{CATEGORY_NAMES[language][id]}</span>
              <span className={left < 0 ? "font-bold text-stop tabular-nums" : "tabular-nums"}>
                {left < 0 ? fill(t.rowOver, { over: formatRupees(-left) }) : fill(t.rowLeft, { left: formatRupees(left), limit: formatRupees(limit) })}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-white" aria-hidden="true">
              <div className={left <= limit * 0.1 ? "h-full bg-stop" : "h-full bg-go"} style={{ width: `${limit > 0 ? Math.max(0, Math.min(1, left / limit)) * 100 : 0}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="button-plain" onClick={onSpend}>{t.addSpending}</button>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="button-quiet" onClick={onEdit}>{t.editBudget}</button>
        <button type="button" className="button-quiet" onClick={onMonth}>{t.history}</button>
      </div>
      <div className="sticky bottom-0 -mx-5 bg-paper px-5 pt-2 pb-5">
        <button type="button" className="button-main w-full text-xl!" onClick={onScan}>{t.scanToPay}</button>
      </div>
    </section>
  );
}
