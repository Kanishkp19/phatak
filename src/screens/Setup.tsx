"use client";

import { useState } from "react";

import { Barrier } from "@/components/Barrier";
import { SpeakOrType } from "@/components/SpeakOrType";
import { api } from "@/lib/api";
import type { Budgets } from "@/lib/budget";
import type { Strings } from "@/lib/strings";

type Props = { t: Strings; onRead: (incomePaise: number, budgets: Budgets) => void; onDemo: () => void };

/** First visit: say your budget, type it, fill it in, or try the demo. */
export function Setup({ t, onRead, onDemo }: Props) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function read(words: string) {
    setBusy(true);
    setProblem("");
    try {
      const { incomePaise, budgets } = await api.budget(words);
      if (incomePaise || Object.keys(budgets).length) onRead(incomePaise, budgets);
      else setProblem(t.noAmounts);
    } catch {
      setProblem(t.aiDown);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-5">
      <Barrier open />
      <h2 className="title text-4xl">{t.tagline}</h2>
      <div className="grid gap-2">
        <p className="text-lg">{t.setupHelp}</p>
        <p className="border-l-4 border-marigold pl-3">{t.setupExample}</p>
      </div>
      <SpeakOrType t={t} label={t.speak} busy={busy ? t.thinking : null} onWords={read} />
      {problem && <p role="alert" className="text-stop">{problem}</p>}
      <div className="grid gap-3 border-t-2 border-ink/15 pt-5">
        <button type="button" className="button-plain" onClick={onDemo}>{t.tryDemo}</button>
        <button type="button" className="button-quiet" onClick={() => onRead(0, {})}>{t.fillMyself}</button>
      </div>
      <p className="text-base">{t.privacy}</p>
    </section>
  );
}
