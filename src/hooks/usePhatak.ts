"use client";

import { useEffect, useState } from "react";

import { addPayment, type BudgetState, type Budgets, checkPayment, EMPTY_STATE, type Goal, leftIn, type Payment, removeByHand, setStatus, type Spending } from "@/lib/budget";
import { CATEGORY_IDS, CATEGORY_NAMES, type Category, type Language } from "@/lib/categories";
import { demoState } from "@/lib/demo";
import type { Draft } from "@/lib/draft";
import { goalProgress } from "@/lib/goal";
import { formatRupees } from "@/lib/money";
import { saveState } from "@/lib/store";
import { fill, type Strings } from "@/lib/strings";
import type { UpiLink } from "@/lib/upiLink";
import { forgetVoice } from "@/lib/voiceStore";

/** Which screen is showing, and what it needs. */
export type View =
  | { name: "home" | "scan" | "month" | "spend" | "ask" | "goal" | "future" }
  | { name: "edit"; incomePaise: number; budgets: Budgets }
  | { name: "check"; link: UpiLink }
  | { name: "closed" | "open"; draft: Draft }
  | { name: "outcome"; id: string };

const HOME: View = { name: "home" };

function asPayment(draft: Draft, status: Payment["status"], at: number): Payment {
  return { id: draft.id, at, payee: draft.link.name, category: draft.category, paise: draft.paise, status, move: draft.move };
}

/**
 * Everything the person can do, and the screen it leads to.
 * @param saved the budget kept on this phone, or null on a first visit
 * @param t the words for messages
 * @param language the language of budget names in messages
 */
export function usePhatak(saved: BudgetState | null, t: Strings, language: Language) {
  const [demo, setDemo] = useState<BudgetState | null>(null);
  const [view, setView] = useState<View>(HOME);
  const [note, setNote] = useState("");
  // Read once per screen change, so every sum on a screen uses the same moment.
  const [now, setNow] = useState(() => Date.now());
  const state = demo ?? saved;

  useEffect(() => {
    const goHome = () => { setView(HOME); setNow(Date.now()); };
    window.addEventListener("popstate", goHome);
    return () => window.removeEventListener("popstate", goHome);
  }, []);

  useEffect(() => { if (!saved) void forgetVoice(); }, [saved]);

  /** Leaving home adds one step to the browser history, so the phone's back button returns home. */
  function go(next: View, message = "") {
    if (view.name === "home" && next.name !== "home") window.history.pushState({ phatak: true }, "");
    setNote(message);
    setNow(Date.now());
    setView(next);
    window.scrollTo(0, 0);
    if (view.name !== "home" && next.name === "home" && window.history.state?.phatak) window.history.back();
  }

  function store(next: BudgetState) {
    if (demo) setDemo(next);
    else saveState(next);
  }

  function saveBudget(incomePaise: number, budgets: Budgets) {
    store({ ...(state ?? EMPTY_STATE), incomePaise, budgets });
    go(HOME, t.saved);
  }

  function check(link: UpiLink, category: Category, paise: number) {
    if (!state) return;
    const time = Date.now();
    store({ ...state, remembered: { ...state.remembered, [link.upiId]: category } });
    const { open } = checkPayment(state, category, paise, time);
    const draft: Draft = { id: crypto.randomUUID(), link, category, paise, move: null };
    go({ name: open ? "open" : "closed", draft });
  }

  function sent(draft: Draft) {
    if (!state) return;
    store(addPayment(state, asPayment(draft, "unsure", Date.now())));
    go({ name: "outcome", id: draft.id });
  }

  function stop(draft: Draft) {
    if (!state) return;
    const at = Date.now();
    const next = addPayment(state, asPayment({ ...draft, move: null }, "avoided", at));
    store(next);
    const progress = goalProgress(next, at);
    const goal = next.goal && progress ? ` ${next.goal.name}: ${fill(t.goalSum, { done: formatRupees(progress.donePaise), target: formatRupees(next.goal.targetPaise) })}.` : "";
    go(HOME, fill(t.resisted, { amount: formatRupees(draft.paise) }) + goal);
  }

  /** Changing a resolution keeps what already counts toward it. */
  function saveGoal(goal: Omit<Goal, "startedAt"> | null) {
    if (!state) return;
    if (!goal && !demo) void forgetVoice();
    store({ ...state, goal: goal ? { ...goal, startedAt: state.goal?.startedAt ?? Date.now() } : undefined });
    go(HOME, t.saved);
  }

  function answer(id: string, status: "paid" | "cancelled" | "unsure") {
    if (!state) return;
    store(setStatus(state, id, status));
    go(HOME, { paid: t.saved, cancelled: t.undone, unsure: t.savedUnsure }[status]);
  }

  function addSpending(items: Spending[]) {
    if (!state) return;
    const at = Date.now();
    const next = items.reduce((sum, { what, category, paise }) => (category
      ? addPayment(sum, { id: crypto.randomUUID(), at, payee: what, category, paise, status: "paid", move: null, byHand: true })
      : sum), state);
    store(next);
    const over = CATEGORY_IDS.filter((id) => items.some(({ category }) => category === id) && leftIn(next, id, at) < 0)
      .map((id) => fill(t.nowOver, { name: CATEGORY_NAMES[language][id], over: formatRupees(-leftIn(next, id, at)) }));
    go(HOME, [fill(t.added, { amount: formatRupees(items.reduce((sum, { paise }) => sum + paise, 0)) }), ...over].join(" "));
  }

  function removeSpending(id: string) {
    if (state) store(removeByHand(state, id));
  }

  function startDemo() {
    setDemo(demoState(Date.now(), t.demoGoal));
    go(HOME);
  }

  /** Someone with no budget has no screen to delete their voice from, so it goes with the demo. */
  function leaveDemo() {
    if (!saved) void forgetVoice();
    setDemo(null);
    go(HOME);
  }

  function reset() {
    if (demo) return leaveDemo();
    void forgetVoice();
    saveState(null);
    go(HOME);
  }

  return { state, view, note, now, isDemo: demo !== null, go, goHome: () => go(HOME), saveBudget, check, sent, stop, answer, addSpending, removeSpending, saveGoal, startDemo, leaveDemo, reset };
}

export type Phatak = ReturnType<typeof usePhatak>;
