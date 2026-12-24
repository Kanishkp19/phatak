"use client";

import { useState } from "react";

import { Barrier } from "@/components/Barrier";
import { QrScanner } from "@/components/QrScanner";
import { ShareStep } from "@/components/ShareStep";
import { parseUpiLink, type UpiLink } from "@/lib/upiLink";

/** Phase 0: scan a code, set an amount, and send it to a payment app as a picture. */
export function PaymentTest() {
  const [link, setLink] = useState<UpiLink | null>(null);
  const [problem, setProblem] = useState("");

  function useText(text: string) {
    const found = parseUpiLink(text);
    setLink(found);
    setProblem(found ? "" : "That is not a UPI payment QR code. Scan the code a shop or friend uses to receive money.");
  }

  return (
    <div className="grid gap-5">
      <Barrier open={link !== null} />
      {problem && <p role="alert" className="rounded-xl border-2 border-stop p-3 text-stop">{problem}</p>}
      {link ? (
        <ShareStep key={link.raw} link={link} onAgain={() => setLink(null)} />
      ) : (
        <QrScanner onText={useText} onProblem={setProblem} />
      )}
    </div>
  );
}
