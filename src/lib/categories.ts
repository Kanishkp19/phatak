import { type Language, LANGUAGES } from "./languages";
import { LOCALES } from "./locales";

/** Every budget a payment can belong to, in display order. */
export const CATEGORY_IDS = [
  "rent", "groceries", "eatingOut", "travel", "bills", "health", "shopping", "fun", "people", "savings",
] as const;

export type Category = (typeof CATEGORY_IDS)[number];

export type { Language };

/** What each budget is called, in every language. */
export const CATEGORY_NAMES = Object.fromEntries(LANGUAGES.map((id) => [id, LOCALES[id].names])) as Record<Language, Record<Category, string>>;

/** The barrier never closes for these. */
export const ALWAYS_OPEN: readonly Category[] = ["health"];

/** Money is never moved out of these, because missing them causes real trouble. */
export const PROTECTED: readonly Category[] = ["rent", "bills", "health"];
