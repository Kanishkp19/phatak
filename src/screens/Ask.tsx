"use client";

import { useState } from "react";

import { SpeakOrType } from "@/components/SpeakOrType";
import { useVoice } from "@/hooks/useVoice";
import { answerFrom } from "@/lib/answer";
import { api } from "@/lib/api";
import type { BudgetState } from "@/lib/budget";
import type { Language } from "@/lib/languages";
import { LOCALES } from "@/lib/locales";
import type { Strings } from "@/lib/strings";

const REMEMBERED = 2;

type Turn = { said: string; reply: string; failed: boolean };
type Props = { t: Strings; language: Language; state: BudgetState; now: number; onBack: () => void };

/** Ask about your own money. Sarvam understands the question; the sums happen on this phone. */
export function Ask({ t, language, state, now, onBack }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const voice = useVoice();
  const last = turns.at(-1);

  async function ask(said: string) {
    voice.silence();
    setBusy(true);
    let turn: Turn = { said, reply: t.aiDown, failed: true };
    try {
      const { lookups, crisis } = await api.ask(said, turns.filter(({ failed }) => !failed).slice(-REMEMBERED).map((past) => past.said));
      const reply = crisis ? LOCALES[language].replies.crisis : answerFrom({ state, now, t, language }, lookups);
      turn = { said, reply, failed: false };
      void voice.speak(language, reply);
    } catch {
      // The reply already says Sarvam could not be reached.
    }
    setTurns((past) => [...past, turn]);
    setBusy(false);
  }

  return (
    <section className="grid gap-5">
      <h2 className="title text-4xl">{t.askTitle}</h2>
      {!last && <p className="text-lg">{t.askHelp}</p>}
      <div aria-live="polite" className="grid gap-4 empty:hidden">
        {turns.map(({ said, reply }, index) => (
          <div key={index} className="grid gap-2">
            <p><span className="font-bold">{t.you}: </span>{said}</p>
            <p className="rounded-2xl border-2 border-ink bg-white p-4 text-xl leading-snug"><span className="font-bold">{t.guard}: </span>{reply}</p>
          </div>
        ))}
      </div>
      {last && !last.failed && !busy && <button type="button" className="button-quiet" onClick={() => void voice.speak(language, last.reply)}>{t.replay}</button>}
      <SpeakOrType key={turns.length} t={t} label={last ? t.askMore : t.speak} busy={busy ? t.thinking : null} onWords={(words) => void ask(words)} />
      {!last && !busy && (
        <div className="grid gap-3 border-t-2 border-ink/15 pt-5">
          <p>{t.askTry}</p>
          {[t.askSample1, t.askSample2, t.askSample3].map((sample) => <button key={sample} type="button" className="button-plain" onClick={() => void ask(sample)}>{sample}</button>)}
        </div>
      )}
      <button type="button" className="button-quiet" onClick={() => { voice.silence(); onBack(); }}>{t.back}</button>
    </section>
  );
}
