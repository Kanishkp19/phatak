"use client";

import { type FormEvent, useEffect, useState } from "react";

import { api } from "@/lib/api";
import { CATEGORY_IDS, CATEGORY_NAMES, type Category, type Language } from "@/lib/categories";
import { toPaise, toRupeeText } from "@/lib/money";
import type { Strings } from "@/lib/strings";
import type { UpiLink } from "@/lib/upiLink";

type Props = {
  t: Strings;
  language: Language;
  link: UpiLink;
  /** What the person chose last time for this payee. */
  remembered: Category | undefined;
  onCheck: (category: Category, paise: number) => void;
  onBack: () => void;
};

/** undefined while Sarvam Prism is deciding, null when it is not sure. */
function useSuggestion(link: UpiLink, skip: boolean): Category | null | undefined {
  const [suggestion, setSuggestion] = useState<Category | null>();
  useEffect(() => {
    if (skip || !link.name) return;
    let stale = false;
    api.sort(link.name, link.shopCode).catch(() => null).then((found) => { if (!stale) setSuggestion(found); });
    return () => { stale = true; };
  }, [link, skip]);
  return link.name ? suggestion : null;
}

/** Who, how much, and which budget. */
export function CheckPayment({ t, language, link, remembered, onCheck, onBack }: Props) {
  const [typed, setTyped] = useState("");
  const [chosen, setChosen] = useState<Category | undefined>(remembered);
  const [tried, setTried] = useState(false);
  const suggestion = useSuggestion(link, remembered !== undefined);
  const category = chosen ?? suggestion ?? undefined;
  const paise = link.amountPaise ?? toPaise(typed);
  const sorting = !category && suggestion === undefined;
  const help = sorting ? t.sorting : !category ? t.pickOne : !chosen ? t.suggested : "";

  function submit(event: FormEvent) {
    event.preventDefault();
    setTried(true);
    if (category && paise) onCheck(category, paise);
  }

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate>
      <div>
        <p>{t.paying}</p>
        <h2 className="title text-3xl break-words">{link.name || t.noName}</h2>
        <p className="break-all">{link.upiId}</p>
      </div>
      <label className="grid gap-1">{t.amount}
        <input inputMode="decimal" autoComplete="off" readOnly={link.amountPaise !== null} aria-invalid={tried && !paise}
          value={link.amountPaise === null ? typed : toRupeeText(link.amountPaise).replace(/\.00$/, "")}
          onChange={(event) => setTyped(event.target.value.replaceAll(",", ""))}
          className="field font-display text-4xl font-bold tabular-nums read-only:bg-transparent aria-invalid:border-stop" />
      </label>
      {tried && !paise && <p role="alert" className="text-stop">{t.badAmount}</p>}
      {link.isSigned && link.amountPaise === null && <p>{t.signed}</p>}
      <fieldset className="grid gap-3">
        <legend className="mb-1 font-bold">{t.whichBudget}</legend>
        <p role="status" className="min-h-6">{help}</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_IDS.map((id) => (
            <label key={id} className="chip">
              <input type="radio" name="category" className="sr-only" checked={category === id} onChange={() => setChosen(id)} />
              {CATEGORY_NAMES[language][id]}
            </label>
          ))}
        </div>
      </fieldset>
      <button className="button-main" disabled={!category}>{t.check}</button>
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </form>
  );
}
