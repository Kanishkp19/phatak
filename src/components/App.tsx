"use client";

import { type ReactNode, useEffect } from "react";

import { Barrier } from "@/components/Barrier";
import { Screens } from "@/components/Screens";
import { usePhatak } from "@/hooks/usePhatak";
import type { BudgetState } from "@/lib/budget";
import type { Language } from "@/lib/categories";
import { saveLanguage, useLanguage, useSavedState } from "@/lib/store";
import { STRINGS } from "@/lib/strings";

/** Waits for the saved budget, which only exists in the browser, then shows the app. */
export function App() {
  const saved = useSavedState();
  const language = useLanguage();
  useEffect(() => { document.documentElement.lang = language === "hi" ? "hi" : "en-IN"; }, [language]);

  return (
    <div className="mx-auto grid min-h-dvh w-full max-w-md grid-cols-1 content-start gap-5 px-5 pt-5 pb-8">
      <header className="flex items-center justify-between gap-3">
        <h1 className="title text-3xl">{language === "hi" ? "फाटक" : "Phatak"}</h1>
        <button type="button" lang={language === "hi" ? "en" : "hi"} className="min-h-11 rounded-full border-2 border-ink px-4 font-bold"
          onClick={() => saveLanguage(language === "hi" ? "en" : "hi")}>{language === "hi" ? "English" : "हिन्दी"}</button>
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
