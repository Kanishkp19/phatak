import { type Language, LANGUAGES } from "./languages";
import { LOCALES } from "./locales";
import type { Locale } from "./locales/en";

export type Strings = Locale["strings"];

/** What the screens say, in every language. */
export const STRINGS = Object.fromEntries(LANGUAGES.map((id) => [id, LOCALES[id].strings])) as Record<Language, Strings>;

/**
 * Fills the gaps in a phrase.
 * @param phrase text with gaps such as "{n} days"
 * @param values what goes in each gap
 */
export function fill(phrase: string, values: Record<string, string | number>): string {
  return phrase.replace(/\{(\w+)\}/g, (gap, name: string) => String(values[name] ?? gap));
}
