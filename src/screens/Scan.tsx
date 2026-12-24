"use client";

import { useState } from "react";

import { QrScanner } from "@/components/QrScanner";
import { DEMO_CODES } from "@/lib/draft";
import { formatRupees } from "@/lib/money";
import type { Strings } from "@/lib/strings";
import { parseUpiLink, type UpiLink } from "@/lib/upiLink";

type Props = { t: Strings; demo: boolean; onLink: (link: UpiLink) => void; onBack: () => void };

/** Reads a payment code. The demo offers made-up shops instead of the camera. */
export function Scan({ t, demo, onLink, onBack }: Props) {
  const [problem, setProblem] = useState("");

  function useText(text: string) {
    const link = parseUpiLink(text);
    if (link) onLink(link);
    else setProblem(t.notUpi);
  }

  return (
    <section className="grid gap-4">
      {problem && <p role="alert" className="rounded-xl border-2 border-stop p-3 text-stop">{problem}</p>}
      {demo ? <DemoShops t={t} onLink={onLink} /> : <QrScanner t={t} onText={useText} onProblem={setProblem} />}
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </section>
  );
}

function DemoShops({ t, onLink }: { t: Strings; onLink: (link: UpiLink) => void }) {
  const links = DEMO_CODES.map(parseUpiLink).filter((link) => link !== null);
  return (
    <div className="grid gap-3">
      <h2 className="title text-3xl">{t.demoPick}</h2>
      {links.map((link) => (
        <button key={link.upiId} type="button" className="button-plain flex! justify-between gap-3 text-left!" onClick={() => onLink(link)}>
          <span>{link.name}</span><span className="tabular-nums">{formatRupees(link.amountPaise ?? 0)}</span>
        </button>
      ))}
    </div>
  );
}
