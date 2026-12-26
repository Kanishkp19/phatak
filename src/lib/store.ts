import { useSyncExternalStore } from "react";

import { type BudgetState, budgetStateSchema } from "./budget";
import { type Language, toLanguage } from "./languages";

const STATE_KEY = "phatak-state";
const LANGUAGE_KEY = "phatak-language";

const listeners = new Set<() => void>();
let cachedText: string | null = null;
let cachedState: BudgetState | null = null;
// Used when the browser refuses storage, such as in some private windows.
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string | null): void {
  if (value === null) memory.delete(key);
  else memory.set(key, value);
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // The copy in memory still works until the page closes.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readState(): BudgetState | null {
  const text = read(STATE_KEY);
  if (text === cachedText) return cachedState;
  cachedText = text;
  try {
    cachedState = text ? budgetStateSchema.parse(JSON.parse(text)) : null;
  } catch {
    cachedState = null;
  }
  return cachedState;
}

/** @returns the saved budget, null if none is saved, or undefined before the page has loaded */
export function useSavedState(): BudgetState | null | undefined {
  return useSyncExternalStore<BudgetState | null | undefined>(subscribe, readState, () => undefined);
}

/** Saves the budget on this phone; null deletes it. */
export function saveState(state: BudgetState | null): void {
  write(STATE_KEY, state && JSON.stringify(state));
}

/** @returns the chosen language, English until the person changes it */
export function useLanguage(): Language {
  return useSyncExternalStore<Language>(subscribe, () => toLanguage(read(LANGUAGE_KEY)) ?? "en", () => "en");
}

/** Remembers the chosen language on this phone. */
export function saveLanguage(language: Language): void {
  write(LANGUAGE_KEY, language);
}
