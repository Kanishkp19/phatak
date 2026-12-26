"use client";

import { useState } from "react";

import { useFutureYou } from "@/hooks/useFutureYou";
import { useRecorder } from "@/hooks/useRecorder";
import type { Language } from "@/lib/languages";
import { fill, type Strings } from "@/lib/strings";

const MAX_SECONDS = 14;

type Props = { t: Strings; language: Language; goal: string; onBack: () => void };

/** Record your own voice once, with consent said aloud. Then hear it, replace it or delete it. */
export function FutureYou({ t, language, goal, onBack }: Props) {
  const [making, setMaking] = useState(false);
  const [again, setAgain] = useState(false);
  const [problem, setProblem] = useState("");
  const future = useFutureYou(language, goal);
  const done = future.ready && !again;

  async function make(clip: File) {
    setMaking(true);
    try {
      if (clip.size && await future.make(clip)) setAgain(false);
      else setProblem(t.futureUnclear);
    } catch {
      setProblem(t.aiDown);
    } finally {
      setMaking(false);
    }
  }

  const recorder = useRecorder(make, () => setProblem(t.micBlocked), MAX_SECONDS);
  const recording = recorder.secondsLeft !== null;

  function toggle() {
    setProblem("");
    if (recording) recorder.stop();
    else void recorder.start();
  }

  function forget() {
    setAgain(false);
    void future.forget();
  }

  return (
    <section className="grid gap-5">
      <h2 className="title text-4xl">{t.futureTitle}</h2>
      <p className="text-lg">{done ? t.futureReady : t.futureHelp}</p>
      {done && (
        <>
          <p className="border-l-4 border-marigold pl-3 text-xl">{future.line}</p>
          <button type="button" className="button-main" onClick={future.play}>{t.futureHear}</button>
          <button type="button" className="button-plain" onClick={() => { future.silence(); setAgain(true); }}>{t.futureAgain}</button>
        </>
      )}
      {!done && !making && (
        <>
          <div className="grid gap-2">
            <p>{t.futureReadAloud}</p>
            <p className="rounded-2xl border-2 border-ink bg-white p-4 text-xl leading-snug">{t.futureConsent}</p>
          </div>
          <button type="button" onClick={toggle} className={recording ? "button-main bg-stop! text-white" : "button-main"}>{recording ? t.stop : t.futureRecord}</button>
          {recording && <p role="status" className="text-center tabular-nums">{fill(t.listening, { n: recorder.secondsLeft ?? 0 })}</p>}
          <p>{t.futureNote}</p>
        </>
      )}
      {making && <p role="status" className="button-plain animate-pulse motion-reduce:animate-none">{t.futureMaking}</p>}
      {problem && <p role="alert" className="text-stop">{problem}</p>}
      {future.ready && !making && !recording && <button type="button" className="button-quiet text-stop" onClick={forget}>{t.futureDelete}</button>}
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </section>
  );
}
