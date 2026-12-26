import type { Language } from "./languages";
import { LOCALES } from "./locales";
import { fill } from "./strings";

/**
 * What Future You says. The words are ours; only the name of the resolution comes from the person.
 * @param goal what they are saving for
 */
export function reminderLine(language: Language, goal: string): string {
  const name = goal.replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  return fill(LOCALES[language].replies.future, { goal: name });
}
