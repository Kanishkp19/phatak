"use client";

import { useState } from "react";

import { type BudgetState, monthPayments, type Payment } from "@/lib/budget";
import { CATEGORY_NAMES, type Language } from "@/lib/categories";
import { formatRupees } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";

type Props = { t: Strings; language: Language; state: BudgetState; now: number; onOpen: (payment: Payment) => void; onRemove: (id: string) => void; onReset: () => void; onBack: () => void };

/** Every payment and refusal this month. */
export function Month({ t, language, state, now, onOpen, onRemove, onReset, onBack }: Props) {
  const [asking, setAsking] = useState(false);
  const payments = monthPayments(state, now);
  const kept = payments.filter((p) => p.status === "avoided").reduce((sum, p) => sum + p.paise, 0);
  const names = CATEGORY_NAMES[language];

  return (
    <section className="grid gap-5">
      <h2 className="title text-4xl">{t.monthTitle}</h2>
      {kept > 0 && <p className="text-xl font-bold text-go">{fill(t.kept, { n: formatRupees(kept) })}</p>}
      {!payments.length && <p>{t.noPayments}</p>}
      <ul className="grid divide-y-2 divide-ink/15">
        {payments.map((payment) => (
          <li key={payment.id} className="grid grid-cols-[1fr_auto] gap-x-3 py-3">
            <span className="font-bold break-words">{payment.payee || t.noName}</span>
            <span className="font-bold tabular-nums">{formatRupees(payment.paise)}</span>
            <span>{names[payment.category]}{payment.move && `, ${fill(t.from, { name: names[payment.move.from] })}`}</span>
            {payment.status === "unsure"
              ? <button type="button" className="underline" onClick={() => onOpen(payment)}>{t.status.unsure}</button>
              : <span>{payment.byHand ? t.byHand : t.status[payment.status]}</span>}
            {payment.byHand && <button type="button" className="col-start-2 min-h-11 justify-self-end underline" aria-label={`${t.takeOut}: ${payment.payee || t.noName}`} onClick={() => onRemove(payment.id)}>{t.takeOut}</button>}
          </li>
        ))}
      </ul>
      <button type="button" className="button-plain" onClick={onBack}>{t.back}</button>
      {asking ? (
        <div role="alertdialog" aria-label={t.reset} className="grid gap-3 rounded-2xl border-2 border-stop p-4">
          <p>{t.resetAsk}</p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" autoFocus className="button-plain" onClick={() => setAsking(false)}>{t.keep}</button>
            <button type="button" className="button-plain border-stop! text-stop" onClick={onReset}>{t.remove}</button>
          </div>
        </div>
      ) : <button type="button" className="button-quiet text-stop" onClick={() => setAsking(true)}>{t.reset}</button>}
      <p className="text-base">{t.privacy}</p>
    </section>
  );
}
