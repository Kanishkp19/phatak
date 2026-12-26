/** Every language Phatak speaks, in the order people see them. */
export const LANGUAGES = ["en", "hi", "bn", "ta", "te", "mr", "gu", "kn", "ml", "pa", "od"] as const;

export type Language = (typeof LANGUAGES)[number];

/** What each language calls itself, so people can find their own. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English", hi: "हिन्दी", bn: "বাংলা", ta: "தமிழ்", te: "తెలుగు", mr: "मराठी", gu: "ગુજરાતી", kn: "ಕನ್ನಡ", ml: "മലയാളം", pa: "ਪੰਜਾਬੀ", od: "ଓଡ଼ିଆ",
};

/** Letters each language is written in, to check that an answer came back in the right script. */
export const SCRIPTS: Record<Language, RegExp> = {
  en: /[a-z]/i, hi: /[\u0900-\u097f]/, bn: /[\u0980-\u09ff]/, ta: /[\u0b80-\u0bff]/, te: /[\u0c00-\u0c7f]/, mr: /[\u0900-\u097f]/,
  gu: /[\u0a80-\u0aff]/, kn: /[\u0c80-\u0cff]/, ml: /[\u0d00-\u0d7f]/, pa: /[\u0a00-\u0a7f]/, od: /[\u0b00-\u0b7f]/,
};

/** @returns the code browsers know a language by; Sarvam calls Odia "od", browsers call it "or" */
export function htmlLang(language: Language): string {
  return { en: "en-IN", od: "or" }[language as string] ?? language;
}

/** @returns the language for a saved or typed code, or null if Phatak does not speak it */
export function toLanguage(code: string | null): Language | null {
  return LANGUAGES.find((id) => id === code) ?? null;
}
