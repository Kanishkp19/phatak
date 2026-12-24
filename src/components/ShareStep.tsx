"use client";

import { useEffect, useState } from "react";

import { makeQrPicture } from "@/lib/qrPicture";
import { toPaise } from "@/lib/money";
import { type UpiLink, withAmount } from "@/lib/upiLink";

const PAISE_PER_RUPEE = 100;

type Picture = { text: string; file: File; url: string };

/**
 * The picture is drawn before the tap, because browsers only open the share menu
 * straight after a tap.
 */
function useQrPicture(text: string | null): Picture | null {
  const [picture, setPicture] = useState<Picture | null>(null);
  useEffect(() => {
    if (!text) return;
    let stale = false;
    let url = "";
    makeQrPicture(text)
      .then((file) => {
        if (stale) return;
        url = URL.createObjectURL(file);
        setPicture({ text, file, url });
      })
      .catch(() => undefined);
    return () => {
      stale = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [text]);
  return picture?.text === text ? picture : null;
}

/** Shows the payee and sends the payment to an app the user picks. */
export function ShareStep({ link, onAgain }: { link: UpiLink; onAgain: () => void }) {
  const [typed, setTyped] = useState("1");
  const [note, setNote] = useState("");
  const paise = link.amountPaise ?? toPaise(typed);
  const picture = useQrPicture(paise === null ? null : withAmount(link, paise));

  async function share() {
    if (!picture) return;
    const files = [picture.file];
    if (!navigator.canShare?.({ files })) {
      setNote("This browser cannot share pictures. Open this page in Chrome on your phone, or save the picture below.");
      return;
    }
    try {
      await navigator.share({ files });
      setNote("Sent. Check your payment app to see whether the payment went through.");
    } catch (error) {
      const cancelled = error instanceof DOMException && error.name === "AbortError";
      setNote(cancelled ? "Nothing was sent." : "The payment app did not open. Save the picture below and pick it inside the app.");
    }
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(link.upiId);
      setNote("UPI ID copied. Open your payment app and paste it.");
    } catch {
      setNote(`Copy this UPI ID by hand: ${link.upiId}`);
    }
  }

  return (
    <section className="grid gap-4">
      <div>
        <p>Paying</p>
        <h2 className="font-display text-3xl leading-tight font-bold break-words">{link.name}</h2>
        <p className="break-all">{link.upiId}</p>
      </div>
      <label className="grid gap-1">
        Amount in rupees
        <input inputMode="decimal" autoComplete="off" disabled={link.amountPaise !== null}
          value={link.amountPaise === null ? typed : String(link.amountPaise / PAISE_PER_RUPEE)}
          onChange={(event) => setTyped(event.target.value)} aria-invalid={paise === null}
          className="w-full rounded-xl border-2 border-ink bg-white px-4 py-3 font-display text-4xl font-bold tabular-nums disabled:bg-paper" />
      </label>
      {paise === null && <p role="alert" className="text-stop">Enter an amount such as 1 or 12.50.</p>}
      {link.isSigned && link.amountPaise === null && <p>This code is signed, so your payment app may refuse the added amount.</p>}
      <button type="button" className="button-main" disabled={!picture} onClick={share}>Send to payment app</button>
      <p>In the share menu, choose Google Pay. Check the name and amount there before entering your PIN.</p>
      <p role="status" className="font-bold empty:hidden">{note}</p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="button-plain" onClick={copyId}>Copy UPI ID</button>
        {picture && <a className="button-plain" href={picture.url} download="payment-qr.png">Save picture</a>}
      </div>
      <button type="button" className="min-h-12 underline" onClick={onAgain}>Scan another code</button>
    </section>
  );
}
