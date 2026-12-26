"use client";

import { type ReactNode, useEffect } from "react";

import { Barrier } from "@/components/Barrier";
import { Screens } from "@/components/Screens";
import { usePhatak } from "@/hooks/usePhatak";
import type { BudgetState } from "@/lib/budget";
import { htmlLang, type Language, LANGUAGE_NAMES, LANGUAGES, toLanguage } from "@/lib/languages";
import { saveLanguage, useLanguage, useSavedState } from "@/lib/store";
import { STRINGS } from "@/lib/strings";

/** Waits for the saved budget, which only exists in the browser, then shows the app. */
export function App() {
  const saved = useSavedState();
  const language = useLanguage();
  useEffect(() => { document.documentElement.lang = htmlLang(language); }, [language]);

  return (
    <div className="mx-auto grid min-h-dvh w-full max-w-md grid-cols-1 content-start gap-5 px-5 pt-5 pb-8">
      <header className="flex items-center justify-between gap-3">
        <h1 className="title text-3xl">{STRINGS[language].guard}</h1>
        <select aria-label={STRINGS[language].language} value={language} onChange={(event) => saveLanguage(toLanguage(event.target.value) ?? "en")}
          className="min-h-11 max-w-40 rounded-full border-2 border-ink bg-paper px-4 font-bold">
          {LANGUAGES.map((id) => <option key={id} value={id} lang={htmlLang(id)}>{LANGUAGE_NAMES[id]}</option>)}
        </select>
      </header>
      {saved === undefined ? <Barrier open={false} /> : <Loaded saved={saved} language={language} />}
    </div>
  );
}

function Loaded({ saved, language }: { saved: BudgetState | null; language: Language }): ReactNode {
  const t = STRINGS[language];
  const app = usePhatak(saved, t, language);
  return (
    <>
      {app.isDemo && (
        <p className="flex items-center justify-between gap-3 rounded-xl bg-marigold px-4 py-1 font-bold">
          {t.demoBanner}<button type="button" className="min-h-11 shrink-0 underline" onClick={app.leaveDemo}>{t.leaveDemo}</button>
        </p>
      )}
      <main><Screens t={t} language={language} app={app} /></main>
    </>
  );
}
