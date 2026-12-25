"use client";

import { useState } from "react";

import { CATEGORY_IDS, CATEGORY_NAMES, type Category, type Language } from "@/lib/categories";
import type { Strings } from "@/lib/strings";

type Props = {
  t: Strings;
  language: Language;
  category: Category | undefined;
  /** Where the current choice came from. */
  source: "ai" | "memory" | "person" | "none";
  sorting: boolean;
  onChoose: (category: Category) => void;
};

/** Shows the budget picked for the person. The full list opens only to correct it, or when the AI is unsure. */
export function BudgetPicker({ t, language, category, source, sorting, onChoose }: Props) {
  const [changing, setChanging] = useState(false);
  const names = CATEGORY_NAMES[language];
  const why = { ai: t.pickedByAi, memory: t.sameAsLast, person: t.pickedByYou, none: "" }[source];

  if (sorting && !changing) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-ink p-4">
        <p role="status" className="animate-pulse motion-reduce:animate-none">{t.sorting}</p>
        <button type="button" className="min-h-11 shrink-0 underline" onClick={() => setChanging(true)}>{t.pickMyself}</button>
      </div>
    );
  }
  if (category && !changing) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-white p-4">
        <p role="status"><span className="title block text-2xl">{names[category]}</span>{why}</p>
        <button type="button" className="min-h-11 shrink-0 font-bold underline" onClick={() => setChanging(true)}>{t.change}</button>
      </div>
    );
  }
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2">{changing ? t.pickRight : t.pickOne}</legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORY_IDS.map((id) => (
          <button key={id} type="button" className="chip" aria-pressed={category === id} onClick={() => { onChoose(id); setChanging(false); }}>{names[id]}</button>
        ))}
      </div>
    </fieldset>
  );
}
