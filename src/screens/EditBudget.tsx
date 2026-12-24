"use client";

import { type FormEvent, useState } from "react";

import type { Budgets } from "@/lib/budget";
import { CATEGORY_IDS, CATEGORY_NAMES, type Language } from "@/lib/categories";
import { formatRupees, toPaise, toRupeeText } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";

type Props = {
  t: Strings;
  language: Language;
  incomePaise: number;
  budgets: Budgets;
  onSave: (incomePaise: number, budgets: Budgets) => void;
  onBack: () => void;
};

const show = (paise: number | undefined) => (paise ? toRupeeText(paise).replace(/\.00$/, "") : "");
const isBad = (text: string) => text.trim() !== "" && !/^0+$/.test(text.trim()) && toPaise(text) === null;

/** Check and fix every amount before it is saved. */
export function EditBudget({ t, language, incomePaise, budgets, onSave, onBack }: Props) {
  const [income, setIncome] = useState(show(incomePaise));
  const [texts, setTexts] = useState(() => Object.fromEntries(CATEGORY_IDS.map((id) => [id, show(budgets[id])])));
  const [problem, setProblem] = useState("");
  const total = CATEGORY_IDS.reduce((sum, id) => sum + (toPaise(texts[id]) ?? 0), 0);
  const spare = (toPaise(income) ?? 0) - total;

  function save(event: FormEvent) {
    event.preventDefault();
    if ([income, ...Object.values(texts)].some(isBad)) return setProblem(t.badAmount);
    if (!total) return setProblem(t.needOne);
    const next: Budgets = {};
    for (const id of CATEGORY_IDS) {
      const paise = toPaise(texts[id]);
      if (paise) next[id] = paise;
    }
    onSave(toPaise(income) ?? 0, next);
  }

  return (
    <form onSubmit={save} className="grid gap-4" noValidate>
      <h2 className="title text-3xl">{t.confirmTitle}</h2>
      <p>{t.confirmHelp}</p>
      <Row label={t.income} value={income} onChange={setIncome} strong />
      <div className="grid gap-2 border-y-2 border-ink/15 py-4">
        {CATEGORY_IDS.map((id) => (
          <Row key={id} label={CATEGORY_NAMES[language][id]} value={texts[id]} onChange={(value) => setTexts({ ...texts, [id]: value })} />
        ))}
      </div>
      {income && !isBad(income) && (
        <p role="status" className={spare < 0 ? "font-bold text-stop" : "font-bold"}>
          {fill(spare < 0 ? t.overIncome : t.unassigned, { n: formatRupees(Math.abs(spare)) })}
        </p>
      )}
      {problem && <p role="alert" className="text-stop">{problem}</p>}
      <button className="button-main">{t.save}</button>
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </form>
  );
}

type RowProps = { label: string; value: string; onChange: (value: string) => void; strong?: boolean };

function Row({ label, value, onChange, strong = false }: RowProps) {
  return (
    <label className="grid grid-cols-[1fr_9rem] items-center gap-3">
      <span className={strong ? "font-bold" : ""}>{label}</span>
      <span className="relative">
        <span className="absolute inset-y-0 left-3 grid place-items-center" aria-hidden="true">₹</span>
        <input inputMode="decimal" autoComplete="off" value={value} aria-invalid={isBad(value)}
          onChange={(event) => onChange(event.target.value.replaceAll(",", ""))}
          className="field pl-8! text-right font-bold tabular-nums aria-invalid:border-stop aria-invalid:text-stop" />
      </span>
    </label>
  );
}
