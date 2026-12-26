"use client";

import { type FormEvent, useState } from "react";

import { SpeakOrType } from "@/components/SpeakOrType";
import { api } from "@/lib/api";
import type { Goal } from "@/lib/budget";
import { monthAhead, monthName } from "@/lib/goal";
import type { Language } from "@/lib/languages";
import { toGoalPaise, toRupeeText } from "@/lib/money";
import type { Strings } from "@/lib/strings";

const MAX_NAME = 40;
const MONTHS_SHOWN = 24;

type Draft = { name: string; amount: string; by: string };
type Props = { t: Strings; language: Language; goal: Goal | undefined; now: number; onSave: (goal: Omit<Goal, "startedAt"> | null) => void; onBack: () => void };

const asDraft = (name: string, paise: number, by: string | null): Draft => ({ name, amount: paise ? toRupeeText(paise).replace(/\.00$/, "") : "", by: by ?? "" });

/** Say what you are saving for, check it, and keep it in sight. */
export function GoalForm({ t, language, goal, now, onSave, onBack }: Props) {
  const [draft, setDraft] = useState<Draft | null>(goal ? asDraft(goal.name, goal.targetPaise, goal.by) : null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function read(words: string) {
    setBusy(true);
    setProblem("");
    try {
      const { name, targetPaise, by } = await api.goal(words);
      setDraft(asDraft(name, targetPaise, by));
    } catch {
      setProblem(t.aiDown);
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    const targetPaise = toGoalPaise(draft.amount);
    if (!draft.name.trim()) return setProblem(t.goalNeedName);
    if (!targetPaise) return setProblem(t.badAmount);
    onSave({ name: draft.name.trim(), targetPaise, by: draft.by || null });
  }

  if (!draft) {
    return (
      <section className="grid gap-5">
        <h2 className="title text-4xl">{t.goalTitle}</h2>
        <p className="text-lg">{t.goalHelp}</p>
        <p className="border-l-4 border-marigold pl-3">{t.goalExample}</p>
        <SpeakOrType corrected t={t} label={t.speak} busy={busy ? t.thinking : null} onWords={(words) => void read(words)} />
        {problem && <p role="alert" className="text-stop">{problem}</p>}
        <button type="button" className="button-quiet" onClick={() => setDraft(asDraft("", 0, null))}>{t.fillMyself}</button>
        <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
      </section>
    );
  }
  const months = Array.from({ length: MONTHS_SHOWN }, (_, ahead) => monthAhead(now, ahead));
  const options = draft.by && !months.includes(draft.by) ? [draft.by, ...months] : months;
  return (
    <form onSubmit={save} className="grid gap-4" noValidate>
      <h2 className="title text-4xl">{t.goalTitle}</h2>
      <label className="grid gap-1">{t.goalWhat}
        <input value={draft.name} maxLength={MAX_NAME} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="field text-lg" />
      </label>
      <label className="grid gap-1">{t.amount}
        <input value={draft.amount} inputMode="decimal" autoComplete="off" onChange={(event) => setDraft({ ...draft, amount: event.target.value.replaceAll(",", "") })} className="field text-lg font-bold tabular-nums" />
      </label>
      <label className="grid gap-1">{t.goalBy}
        <select value={draft.by} onChange={(event) => setDraft({ ...draft, by: event.target.value })} className="field min-h-12">
          <option value="">{t.goalNoDate}</option>
          {options.map((month) => <option key={month} value={month}>{monthName(month, language)}</option>)}
        </select>
      </label>
      <p>{t.goalCounts}</p>
      {problem && <p role="alert" className="text-stop">{problem}</p>}
      <button className="button-main">{t.goalSave}</button>
      {goal && <button type="button" className="button-quiet text-stop" onClick={() => onSave(null)}>{t.goalDrop}</button>}
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </form>
  );
}
