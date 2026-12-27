"use client";

import { useState } from "react";

import { QrScanner } from "@/components/QrScanner";
import { type BudgetState, leftIn, limitFor } from "@/lib/budget";
import { CATEGORY_NAMES, type Language } from "@/lib/categories";
import { DEMO_BUDGETS, DEMO_CODES } from "@/lib/draft";
import { formatRupees } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";
import { parseUpiLink, type UpiLink } from "@/lib/upiLink";

type Props = {
  t: Strings;
  language: Language;
  state: BudgetState;
  now: number;
  demo: boolean;
  onLink: (link: UpiLink) => void;
  onBack: () => void;
};

/** Reads a payment code. The demo offers made-up shops instead of the camera. */
export function Scan({ t, language, state, now, demo, onLink, onBack }: Props) {
  const [problem, setProblem] = useState("");

  function useText(text: string) {
    const link = parseUpiLink(text);
    if (link) onLink(link);
    else setProblem(t.notUpi);
  }

  return (
    <section className="grid gap-4">
      {problem && <p role="alert" className="rounded-xl border-2 border-stop p-3 text-stop">{problem}</p>}
      {demo ? <DemoShops t={t} language={language} state={state} now={now} onLink={onLink} /> : <QrScanner t={t} onText={useText} onProblem={setProblem} />}
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </section>
  );
}

type ShopsProps = Pick<Props, "t" | "language" | "state" | "now" | "onLink">;

/** Each shop shows what its budget has left, so a first-time visitor can tell which one closes the gate. */
function DemoShops({ t, language, state, now, onLink }: ShopsProps) {
  const links = DEMO_CODES.map(parseUpiLink).filter((link) => link !== null);
  return (
    <div className="grid gap-3">
      <h2 className="title text-3xl">{t.demoPick}</h2>
      {links.map((link) => {
        const budget = DEMO_BUDGETS[link.upiId];
        const left = leftIn(state, budget, now);
        return (
          <button key={link.upiId} type="button" className="button-plain flex! justify-between gap-3 text-left!" onClick={() => onLink(link)}>
            <span>{link.name}
              <span className={`block text-base font-normal ${(link.amountPaise ?? 0) > left ? "text-stop" : ""}`}>
                {CATEGORY_NAMES[language][budget]}: {fill(t.rowLeft, { left: formatRupees(left), limit: formatRupees(limitFor(state, budget, now)) })}
              </span>
            </span>
            <span className="tabular-nums">{formatRupees(link.amountPaise ?? 0)}</span>
          </button>
        );
      })}
    </div>
  );
}
