"use client";

import { type ChangeEvent, type FormEvent, useState } from "react";

import { SpeakOrType } from "@/components/SpeakOrType";
import { api } from "@/lib/api";
import type { Spending } from "@/lib/budget";
import { CATEGORY_IDS, CATEGORY_NAMES, type Category, type Language } from "@/lib/categories";
import { formatRupees, toPaise, toRupeeText } from "@/lib/money";
import { shrinkPicture } from "@/lib/shrinkPicture";
import { fill, type Strings } from "@/lib/strings";

const MAX_NAME = 60;

type Row = { id: string; what: string; amount: string; category: Category | "" };
type Props = { t: Strings; language: Language; onSave: (items: Spending[]) => void; onBack: () => void };

const blank = (): Row => ({ id: crypto.randomUUID(), what: "", amount: "", category: "" });
const asRow = ({ what, category, paise }: Spending): Row => ({ ...blank(), what, category: category ?? "", amount: toRupeeText(paise).replace(/\.00$/, "") });

/** Cash, or payments made in another app. Said or typed, then checked before anything is counted. */
export function AddSpending({ t, language, onSave, onBack }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");
  const total = rows.reduce((sum, { amount }) => sum + (toPaise(amount) ?? 0), 0);

  async function read(doing: string, find: () => Promise<Spending[]>, nothing: string) {
    setBusy(doing);
    setProblem("");
    try {
      const items = await find();
      setRows(items.map(asRow));
      if (!items.length) setProblem(nothing);
    } catch {
      setProblem(t.aiDown);
    } finally {
      setBusy("");
    }
  }

  const readWords = (words: string) => read(t.thinking, () => api.spend(words), t.noSpending);

  function readPhoto({ target }: ChangeEvent<HTMLInputElement>) {
    const photo = target.files?.[0];
    target.value = "";
    if (!photo) return;
    shrinkPicture(photo).then(
      (picture) => read(t.readingBill, () => api.bill(picture), t.noBill),
      () => setProblem(t.badPicture),
    );
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const items = rows.map(({ what, amount, category }) => ({ what: what.trim(), category: category || null, paise: toPaise(amount) ?? 0 }));
    if (items.some(({ paise }) => !paise)) return setProblem(t.badAmount);
    if (items.some(({ category }) => !category)) return setProblem(t.needCategory);
    onSave(items);
  }

  const change = (id: string, part: Partial<Row>) => setRows(rows.map((row) => (row.id === id ? { ...row, ...part } : row)));

  if (!rows.length) {
    return (
      <section className="grid gap-5">
        <h2 className="title text-4xl">{t.spendTitle}</h2>
        <p className="text-lg">{t.spendHelp}</p>
        <p className="border-l-4 border-marigold pl-3">{t.spendExample}</p>
        <SpeakOrType corrected t={t} label={t.speak} busy={busy || null} onWords={readWords} />
        {!busy && <BillPhoto t={t} onPick={readPhoto} />}
        {problem && <p role="alert" className="text-stop">{problem}</p>}
        <button type="button" className="button-quiet" onClick={() => setRows([blank()])}>{t.fillMyself}</button>
        <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
      </section>
    );
  }
  return (
    <form onSubmit={save} className="grid gap-4" noValidate>
      <h2 className="title text-3xl">{t.confirmTitle}</h2>
      <ul className="grid gap-4">
        {rows.map((row) => (
          <SpendingRow key={row.id} t={t} language={language} row={row} onChange={(part) => change(row.id, part)} onRemove={() => setRows(rows.filter(({ id }) => id !== row.id))} />
        ))}
      </ul>
      <button type="button" className="button-quiet" onClick={() => setRows([...rows, blank()])}>{t.addAnother}</button>
      {problem && <p role="alert" className="text-stop">{problem}</p>}
      <button className="button-main">{fill(t.saveSpending, { amount: formatRupees(total) })}</button>
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </form>
  );
}

function BillPhoto({ t, onPick }: { t: Strings; onPick: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="grid gap-2 text-center">
      <label className="button-plain focus-within:outline-3">
        {t.billPhoto}
        <input type="file" accept="image/*" className="sr-only" onChange={onPick} />
      </label>
      <p className="text-sm">{t.billNote}</p>
    </div>
  );
}

type RowProps = { t: Strings; language: Language; row: Row; onChange: (part: Partial<Row>) => void; onRemove: () => void };

function SpendingRow({ t, language, row, onChange, onRemove }: RowProps) {
  return (
    <li className="grid grid-cols-[1fr_7.5rem] gap-2 rounded-2xl border-2 border-ink p-3">
      <input aria-label={t.what} placeholder={t.what} value={row.what} maxLength={MAX_NAME} onChange={(event) => onChange({ what: event.target.value })} className="field min-w-0" />
      <span className="relative">
        <span className="absolute inset-y-0 left-3 grid place-items-center" aria-hidden="true">₹</span>
        <input aria-label={t.amount} inputMode="decimal" autoComplete="off" value={row.amount} onChange={(event) => onChange({ amount: event.target.value.replaceAll(",", "") })}
          className="field pl-8! text-right font-bold tabular-nums" />
      </span>
      <select aria-label={t.whichBudget} value={row.category} onChange={(event) => onChange({ category: CATEGORY_IDS.find((id) => id === event.target.value) ?? "" })} className="field min-h-12 min-w-0">
        <option value="">{t.whichBudget}</option>
        {CATEGORY_IDS.map((id) => <option key={id} value={id}>{CATEGORY_NAMES[language][id]}</option>)}
      </select>
      <button type="button" className="min-h-11 underline" onClick={onRemove}>{t.takeOut}</button>
    </li>
  );
}
