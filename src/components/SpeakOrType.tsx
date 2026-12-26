"use client";

import { type FormEvent, useState } from "react";

import { useRecorder } from "@/hooks/useRecorder";
import { api } from "@/lib/api";
import { fill, type Strings } from "@/lib/strings";

const MAX_LENGTH = 600;

type Props = {
  t: Strings;
  label: string;
  /** What to show while the words are being answered, or null when idle. */
  busy: string | null;
  /** Keep only the final version when people correct themselves. Off where their exact words matter. */
  corrected?: boolean;
  onWords: (words: string) => void;
};

/** One big button to talk, with typing always available. */
export function SpeakOrType({ t, label, busy, corrected = false, onWords }: Props) {
  const [hearing, setHearing] = useState(false);
  const [typing, setTyping] = useState(false);
  const [problem, setProblem] = useState("");
  const recorder = useRecorder(hear, () => { setProblem(t.micBlocked); setTyping(true); });
  const recording = recorder.secondsLeft !== null;
  const status = hearing ? t.hearing : busy;

  async function hear(clip: File) {
    setHearing(true);
    try {
      const words = clip.size ? await api.listen(clip, corrected) : "";
      if (words) onWords(words.slice(0, MAX_LENGTH));
      else setProblem(t.notHeard);
    } catch {
      setProblem(t.aiDown);
    } finally {
      setHearing(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const words = String(new FormData(event.currentTarget).get("words")).trim();
    if (words) onWords(words);
  }

  function toggle() {
    setProblem("");
    if (recording) recorder.stop();
    else void recorder.start();
  }

  if (status) return <p role="status" className="button-plain animate-pulse motion-reduce:animate-none">{status}</p>;
  return (
    <div className="grid gap-3">
      <button type="button" onClick={toggle} className={recording ? "button-main bg-stop! text-white" : "button-main"}>
        <span className="flex items-center gap-3"><Mic />{recording ? t.stop : label}</span>
      </button>
      {recording && <p role="status" className="text-center tabular-nums">{fill(t.listening, { n: recorder.secondsLeft ?? 0 })}</p>}
      {problem && <p role="alert" className="text-stop">{problem}</p>}
      {typing && !recording && (
        <form onSubmit={submit} className="grid gap-3">
          <label className="grid gap-1">{t.typeHere}
            <textarea name="words" rows={3} maxLength={MAX_LENGTH} required className="field text-lg" />
          </label>
          <button className="button-plain">{t.send}</button>
        </form>
      )}
      {!typing && !recording && <button type="button" className="button-quiet" onClick={() => setTyping(true)}>{t.typeInstead}</button>}
    </div>
  );
}

function Mic() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
