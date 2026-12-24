import type { Payment } from "@/lib/budget";
import { formatRupees } from "@/lib/money";
import type { Strings } from "@/lib/strings";

type Props = { t: Strings; payment: Payment; onAnswer: (status: "paid" | "cancelled" | "unsure") => void };

/** A web page cannot see whether a payment worked, so it asks. */
export function Outcome({ t, payment, onAnswer }: Props) {
  return (
    <section className="grid gap-4">
      <h2 className="title text-4xl">{t.outcomeTitle}</h2>
      <p className="text-xl font-bold break-words">{formatRupees(payment.paise)}, {payment.payee || t.noName}</p>
      <p>{t.outcomeHelp}</p>
      <button type="button" className="button-main" onClick={() => onAnswer("paid")}>{t.yes}</button>
      <button type="button" className="button-plain" onClick={() => onAnswer("cancelled")}>{t.no}</button>
      <button type="button" className="button-quiet" onClick={() => onAnswer("unsure")}>{t.notSure}</button>
    </section>
  );
}
