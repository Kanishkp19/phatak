const PAISE_PER_RUPEE = 100;

const EVERYDAY_DIGITS = 6;
const GOAL_DIGITS = 8;

function readAmount(text: string, maxDigits: number): number | null {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match || match[1].length > maxDigits) return null;
  const paise = Number(match[1]) * PAISE_PER_RUPEE + Number((match[2] ?? "").padEnd(2, "0"));
  return paise > 0 ? paise : null;
}

/**
 * Reads an amount typed by a person or found in a QR code.
 * @param text rupees, such as "12" or "12.50"
 * @returns whole paise, or null if it is not a positive amount up to 9,99,999.99
 */
export function toPaise(text: string): number | null {
  return readAmount(text, EVERYDAY_DIGITS);
}

/**
 * Reads what a resolution needs, which can be far more than one payment.
 * @param text rupees, such as "1500000"
 * @returns whole paise, or null if it is not a positive amount up to 9,99,99,999.99
 */
export function toGoalPaise(text: string): number | null {
  return readAmount(text, GOAL_DIGITS);
}

/**
 * @param paise whole paise
 * @returns plain rupees with two decimals, such as "12.05", for payment links
 */
export function toRupeeText(paise: number): string {
  return `${Math.floor(paise / PAISE_PER_RUPEE)}.${String(paise % PAISE_PER_RUPEE).padStart(2, "0")}`;
}

/**
 * @param paise whole paise, may be negative
 * @returns an amount to show, such as "₹1,20,000" or "₹12.50"
 */
export function formatRupees(paise: number): string {
  const digits = paise % PAISE_PER_RUPEE === 0 ? 0 : 2;
  const text = new Intl.NumberFormat("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })
    .format(Math.abs(paise) / PAISE_PER_RUPEE);
  return `${paise < 0 ? "-" : ""}₹${text}`;
}

/** @returns whole paise for whole rupees */
export function rupees(amount: number): number {
  return amount * PAISE_PER_RUPEE;
}
