"use client";

import { useState } from "react";

import { Barrier } from "@/components/Barrier";
import { useQrPicture } from "@/hooks/useQrPicture";
import { CATEGORY_NAMES, type Language } from "@/lib/categories";
import type { Draft } from "@/lib/draft";
import { formatRupees } from "@/lib/money";
import { fill, type Strings } from "@/lib/strings";
import { withAmount } from "@/lib/upiLink";

type Props = {
  t: Strings;
  language: Language;
  draft: Draft;
  /** What the budget will have left; negative when going over. */
  afterPaise: number;
  demo: boolean;
  onSent: () => void;
  onBack: () => void;
};

/** The barrier is up. Hands the payment to the person's own UPI app as a QR picture. */
export function GateOpen({ t, language, draft, afterPaise, demo, onSent, onBack }: Props) {
  const [note, setNote] = useState("");
  const picture = useQrPicture(withAmount(draft.link, draft.paise));
  const names = CATEGORY_NAMES[language];

  async function share() {
    if (demo) return onSent();
    if (!picture) return;
    const files = [picture.file];
    if (!navigator.canShare?.({ files })) return setNote(t.noShare);
    try {
      await navigator.share({ files });
      onSent();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setNote(t.shareFailed);
    }
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(draft.link.upiId);
      setNote(t.copied);
    } catch {
      setNote(draft.link.upiId);
    }
  }

  return (
    <section className="grid gap-5">
      <Barrier open />
      <div className="grid gap-1">
        <h2 className="title text-5xl text-go">{t.goTitle}</h2>
        <p className="text-xl font-bold break-words">{formatRupees(draft.paise)}, {draft.link.name || t.noName}</p>
        {draft.move && <p>{fill(t.goMoved, { amount: formatRupees(draft.move.paise), name: names[draft.move.from] })}</p>}
        <p>{afterPaise < 0
          ? fill(t.goOver, { name: names[draft.category], over: formatRupees(-afterPaise) })
          : fill(t.goLeft, { name: names[draft.category], left: formatRupees(afterPaise) })}</p>
      </div>
      <button type="button" className="button-main text-xl!" disabled={!picture && !demo} onClick={share}>{t.payNow}</button>
      <p>{demo ? t.demoShare : t.payHelp}</p>
      <p role="status" className="font-bold empty:hidden">{note}</p>
      {!demo && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="button-plain" onClick={copyId}>{t.copyId}</button>
            {picture && <a className="button-plain" href={picture.url} download="payment-qr.png">{t.savePicture}</a>}
          </div>
          <button type="button" className="button-quiet" onClick={onSent}>{t.iPaid}</button>
        </>
      )}
      <button type="button" className="button-quiet" onClick={onBack}>{t.back}</button>
    </section>
  );
}
