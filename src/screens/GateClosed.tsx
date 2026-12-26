"use client";

import { useState } from "react";

import { Barrier } from "@/components/Barrier";
import { SpeakOrType } from "@/components/SpeakOrType";
import { useFutureYou } from "@/hooks/useFutureYou";
import { useVoice } from "@/hooks/useVoice";
import { api } from "@/lib/api";
import type { Check } from "@/lib/budget";
import { CATEGORY_NAMES, type Category, type Language } from "@/lib/categories";
import type { ConvinceReply } from "@/lib/contracts";
import { formatRupees } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";

const MAX_TURNS = 2;

type Turn = { said: string; answer: ConvinceReply | null };

type Props = {
  t: Strings;
  language: Language;
  category: Category;
  paise: number;
  check: Check;
  daysLeft: number;
  /** What they are saving for, if they have a resolution. */
  goal: string | undefined;
  onMove: (from: Category) => void;
  onOver: () => void;
  onStop: () => void;
};

/** The barrier is down. Make your case, then choose where the money comes from or walk away. */
export function GateClosed({ t, language, category, paise, check, daysLeft, goal, onMove, onOver, onStop }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const voice = useVoice();
  const names = CATEGORY_NAMES[language];
  const over = formatRupees(check.overPaise);
  const last = turns.at(-1);
  const future = useFutureYou(language, goal);
  // After an emergency, a crisis or a reply that never came, a nudge to save would be wrong.
  const canRemind = future.ready && !busy && turns.every(({ answer }) => answer && !answer.serious);

  async function argue(said: string) {
    setBusy(true);
    const past = turns.map((turn) => ({ said: turn.said, reply: turn.answer?.joke || null }));
    let answer: ConvinceReply | null = null;
    try {
      answer = await api.convince({
        language, category, amountPaise: paise, overPaise: check.overPaise, daysLeft, sources: check.sources,
        turns: [...past, { said, reply: null }],
      });
      void voice.speak(language, answer.reply);
    } catch {
      // The choices below still work without a reply.
    }
    setTurns([...turns, { said, answer }]);
    setBusy(false);
  }

  return (
    <section className="grid gap-5">
      <Barrier open={false} />
      <div>
        <h2 className="title text-5xl text-stop">{fill(t.closedTitle, { over })}</h2>
        <p className="mt-1 text-lg">{fill(t.closedHelp, { name: names[category], left: formatRupees(Math.max(0, check.leftPaise)), amount: formatRupees(paise) })}</p>
      </div>
      {canRemind && (
        <button type="button" className="button-plain border-marigold bg-white text-left" onClick={() => { voice.silence(); future.play(); }}>
          <span>{t.futureHear}<span className="block text-base font-normal">{future.line}</span></span>
        </button>
      )}
      <div aria-live="polite" className="grid gap-4 empty:hidden">
        {turns.map(({ said, answer }, index) => (
          <div key={index} className="grid gap-2">
            <p><span className="font-bold">{t.you}: </span>{said}</p>
            <p className="rounded-2xl border-2 border-ink bg-white p-4 text-xl leading-snug">
              <span className="font-bold">{t.guard}: </span>{answer?.reply ?? t.aiDown}
            </p>
          </div>
        ))}
      </div>
      {last?.answer && !busy && (
        <button type="button" className="button-quiet" onClick={() => { future.silence(); if (last.answer) void voice.speak(language, last.answer.reply); }}>{t.replay}</button>
      )}
      {!last && <p>{t.convinceHelp}</p>}
      {last && !busy && <Choices t={t} language={language} check={check} essential={last.answer?.essential ?? false} onMove={onMove} onOver={onOver} />}
      {turns.length < MAX_TURNS && !last?.answer?.essential && (
        <SpeakOrType key={turns.length} t={t} label={last ? t.tryAgain : t.convince} busy={busy ? t.thinking : null} onWords={(words) => { voice.silence(); future.silence(); void argue(words); }} />
      )}
      {!busy && <button type="button" className="button-plain" onClick={onStop}>
        <span>{t.dontPay}{goal && <span className="block text-base font-normal">{fill(t.goalGate, { amount: formatRupees(paise), goal })}</span>}</span>
      </button>}
    </section>
  );
}

type ChoicesProps = Pick<Props, "t" | "language" | "check" | "onMove" | "onOver"> & { essential: boolean };

/** Only budgets that can really cover it are offered. Nothing moves without a tap. */
function Choices({ t, language, check, essential, onMove, onOver }: ChoicesProps) {
  const over = formatRupees(check.overPaise);
  if (essential) return <button type="button" className="button-main" onClick={onOver}>{t.letThrough}</button>;
  if (!check.sources.length) {
    return (
      <div className="grid gap-3">
        <p>{fill(t.nothingCovers, { over })}</p>
        <button type="button" className="button-plain" onClick={onOver}>{t.payOver}</button>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      {check.sources.map(({ category, leftPaise }) => (
        <button key={category} type="button" className="button-plain" onClick={() => onMove(category)}>
          <span>{fill(t.takeFrom, { over, name: CATEGORY_NAMES[language][category] })}
            <span className="block text-base font-normal">{fill(t.takeLeft, { left: formatRupees(leftPaise) })}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
