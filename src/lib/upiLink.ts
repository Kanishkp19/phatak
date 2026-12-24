import { toPaise, toRupeeText } from "./money";

const PAY_PREFIX = "upi://pay?";
const MAX_LINK_LENGTH = 2048;
const UPI_ID = /^[A-Za-z0-9._-]{2,256}@[A-Za-z0-9.-]{2,64}$/;
const CONTROL_OR_HASH = /[\u0000-\u001f\u007f#]/;

/** A checked UPI payment link. `raw` is kept because rewriting a signed code breaks its signature. */
export type UpiLink = {
  raw: string;
  upiId: string;
  /** Empty when the code gives no name. */
  name: string;
  amountPaise: number | null;
  isSigned: boolean;
  /** Four-digit shop type set by the payment network, when present. */
  shopCode: string | null;
};

/** Returns null for broken encoding or a repeated field, which could hide the real payee. */
function readFields(query: string): Map<string, string> | null {
  const fields = new Map<string, string>();
  for (const part of query.split("&").filter(Boolean)) {
    const [key = "", ...rest] = part.split("=");
    const name = key.toLowerCase();
    if (fields.has(name)) return null;
    try {
      fields.set(name, decodeURIComponent(rest.join("=").replaceAll("+", " ")));
    } catch {
      return null;
    }
  }
  return fields;
}

/**
 * Reads scanned text, which is untrusted.
 * @param text the raw QR contents
 * @returns the link, or null if it is not a usable upi://pay link
 */
export function parseUpiLink(text: string): UpiLink | null {
  const raw = text.trim();
  if (raw.length > MAX_LINK_LENGTH || CONTROL_OR_HASH.test(raw)) return null;
  if (!raw.toLowerCase().startsWith(PAY_PREFIX)) return null;
  const fields = readFields(raw.slice(PAY_PREFIX.length));
  const upiId = fields?.get("pa") ?? "";
  if (!fields || !UPI_ID.test(upiId)) return null;
  const amount = fields.get("am")?.trim() ?? "";
  const amountPaise = amount ? toPaise(amount) : null;
  if (amount && amountPaise === null) return null;
  return {
    raw,
    upiId,
    name: fields.get("pn")?.trim() ?? "",
    amountPaise,
    isSigned: Boolean(fields.get("sign")),
    shopCode: /^\d{4}$/.test(fields.get("mc") ?? "") && fields.get("mc") !== "0000" ? (fields.get("mc") ?? null) : null,
  };
}

/**
 * Adds an amount when the QR code has none.
 * @param link the scanned link
 * @param paise the amount to pay
 * @returns the text to put in the new QR picture; unchanged if the code sets its own amount
 */
export function withAmount(link: UpiLink, paise: number): string {
  if (link.amountPaise !== null) return link.raw;
  const kept = link.raw
    .slice(PAY_PREFIX.length)
    .split("&")
    .filter((part) => part && !["am", "cu"].includes(part.split("=")[0].toLowerCase()));
  return PAY_PREFIX + [...kept, `am=${toRupeeText(paise)}`, "cu=INR"].join("&");
}
