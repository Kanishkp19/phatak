"use client";

import type { Phatak } from "@/hooks/usePhatak";
import { type BudgetState, checkPayment, daysLeft } from "@/lib/budget";
import type { Language } from "@/lib/categories";
import type { Draft } from "@/lib/draft";
import type { Strings } from "@/lib/strings";
import { AddSpending } from "@/screens/AddSpending";
import { Ask } from "@/screens/Ask";
import { CheckPayment } from "@/screens/CheckPayment";
import { EditBudget } from "@/screens/EditBudget";
import { FutureYou } from "@/screens/FutureYou";
import { GateClosed } from "@/screens/GateClosed";
import { GateOpen } from "@/screens/GateOpen";
import { GoalForm } from "@/screens/GoalForm";
import { Home } from "@/screens/Home";
import { Month } from "@/screens/Month";
import { Outcome } from "@/screens/Outcome";
import { Scan } from "@/screens/Scan";
import { Setup } from "@/screens/Setup";

type Props = { t: Strings; language: Language; app: Phatak };

/** Picks the screen to show. */
export function Screens({ t, language, app }: Props) {
  const { state, view, now, go, goHome } = app;
  if (view.name === "edit") {
    return <EditBudget t={t} language={language} incomePaise={view.incomePaise} budgets={view.budgets} onSave={app.saveBudget} onBack={goHome} />;
  }
  if (!state) return <Setup t={t} onRead={(incomePaise, budgets) => go({ name: "edit", incomePaise, budgets })} onDemo={app.startDemo} />;
  if (view.name === "closed" || view.name === "open") {
    return <Gate key={view.name} t={t} language={language} app={app} state={state} draft={view.draft} open={view.name === "open"} />;
  }
  if (view.name === "scan") return <Scan t={t} language={language} state={state} now={now} demo={app.isDemo} onLink={(link) => go({ name: "check", link })} onBack={goHome} />;
  if (view.name === "spend") return <AddSpending t={t} language={language} onSave={app.addSpending} onBack={goHome} />;
  if (view.name === "ask") return <Ask t={t} language={language} state={state} now={now} onBack={goHome} />;
  if (view.name === "goal") return <GoalForm t={t} language={language} goal={state.goal} now={now} onSave={app.saveGoal} onBack={goHome} />;
  if (view.name === "future" && state.goal) return <FutureYou t={t} language={language} goal={state.goal.name} onBack={goHome} />;
  if (view.name === "check") {
    return <CheckPayment t={t} language={language} link={view.link} remembered={state.remembered[view.link.upiId]}
      onCheck={(category, paise) => app.check(view.link, category, paise)} onBack={goHome} />;
  }
  if (view.name === "month") {
    return <Month t={t} language={language} state={state} now={now} onOpen={({ id }) => go({ name: "outcome", id })} onRemove={app.removeSpending} onReset={app.reset} onBack={goHome} />;
  }
  const payment = view.name === "outcome" && state.payments.find(({ id }) => id === view.id);
  if (payment) return <Outcome t={t} payment={payment} onAnswer={(status) => app.answer(payment.id, status)} />;
  return <Home t={t} language={language} state={state} now={now} note={app.note} onScan={() => go({ name: "scan" })} onMonth={() => go({ name: "month" })} onSpend={() => go({ name: "spend" })}
    onAsk={() => go({ name: "ask" })} onGoal={() => go({ name: "goal" })} onFuture={() => go({ name: "future" })}
    onEdit={() => go({ name: "edit", incomePaise: state.incomePaise, budgets: state.budgets })} onConfirm={({ id }) => go({ name: "outcome", id })} />;
}

function Gate({ t, language, app, state, draft, open }: Props & { state: BudgetState; draft: Draft; open: boolean }) {
  const result = checkPayment(state, draft.category, draft.paise, app.now);
  if (open) {
    return <GateOpen t={t} language={language} draft={draft} afterPaise={result.afterPaise + (draft.move?.paise ?? 0)} demo={app.isDemo}
      onSent={() => app.sent(draft)} onBack={() => app.go({ name: "check", link: draft.link })} />;
  }
  return <GateClosed t={t} language={language} category={draft.category} paise={draft.paise} check={result} goal={state.goal?.name} daysLeft={daysLeft(app.now)}
    onMove={(from) => app.go({ name: "open", draft: { ...draft, move: { from, paise: result.overPaise } } })}
    onOver={() => app.go({ name: "open", draft })} onStop={() => app.stop(draft)} />;
}
