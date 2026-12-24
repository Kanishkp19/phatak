const PAY_PREFIX = "upi://pay?";
const MAX_LINK_LENGTH = 2048;
const UPI_ID = /^[A-Za-z0-9._-]{2,256}@[A-Za-z0-9.-]{2,64}$/;
const CONTROL_OR_HASH = /[\u0000-\u001f\u007f#]/;
const PAISE_PER_RUPEE = 100;

/** A checked UPI payment link. `raw` is kept because rewriting a signed code breaks its signature. */
export type UpiLink = {
  raw: string;
  upiId: string;
  name: string;
  amountPaise: number | null;
  isSigned: boolean;
};

/**
 * Reads an amount typed by a person or found in a QR code.
 * @param text rupees, such as "12" or "12.50"
 * @returns whole paise, or null if it is not a positive amount up to 9,99,999.99
 */
export function toPaise(text: string): number | null {
  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  const paise = Number(match[1]) * PAISE_PER_RUPEE + Number((match[2] ?? "").padEnd(2, "0"));
  return paise > 0 ? paise : null;
}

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
    name: fields.get("pn")?.trim() || "Name not given",
    amountPaise,
    isSigned: Boolean(fields.get("sign")),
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
  const rupees = `${Math.floor(paise / PAISE_PER_RUPEE)}.${String(paise % PAISE_PER_RUPEE).padStart(2, "0")}`;
  return PAY_PREFIX + [...kept, `am=${rupees}`, "cu=INR"].join("&");
}
