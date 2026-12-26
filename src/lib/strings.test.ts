import { describe, expect, it } from "vitest";

import { checkPayment } from "./budget";
import { demoState } from "./demo";
import { DEMO_CODES } from "./draft";
import { LANGUAGES, SCRIPTS } from "./languages";
import { LOCALES } from "./locales";
import { en } from "./locales/en";
import { fill } from "./strings";
import { parseUpiLink } from "./upiLink";

const gaps = (phrase: string) => [...phrase.matchAll(/\{\w+\}/g)].map(String).sort();

type Phrases = { [key: string]: string | Phrases };
const phrases = (node: Phrases, path = ""): [string, string][] =>
  Object.entries(node).flatMap(([key, value]) => (typeof value === "string" ? [[path + key, value] as [string, string]] : phrases(value, `${path}${key}.`)));

describe("strings", () => {
  it("should fill gaps and leave unknown ones visible", () => {
    expect(fill("{a} of {b}", { a: 1 })).toBe("1 of {b}");
  });

  it.each(LANGUAGES)("should have every phrase in %s, with the same gaps", (id) => {
    const [source, translated] = [new Map(phrases(en)), new Map(phrases(LOCALES[id]))];
    expect([...translated.keys()].sort()).toEqual([...source.keys()].sort());
    for (const [key, phrase] of source) expect(gaps(translated.get(key) ?? ""), key).toEqual(gaps(phrase));
  });

  it.each(LANGUAGES)("should be written in its own script in %s", (id) => {
    for (const [key, phrase] of phrases(LOCALES[id])) expect(phrase, key).toMatch(SCRIPTS[id]);
  });

  it.each(LANGUAGES)("should give the right helpline number in %s", (id) => {
    expect(LOCALES[id].replies.crisis).toContain("14416");
  });
});

describe("demo", () => {
  it("should stop the first shop and let the second through", () => {
    const now = new Date(2026, 11, 25, 12).getTime();
    const [chaat, metro] = DEMO_CODES.map((code) => parseUpiLink(code)?.amountPaise ?? 0);
    expect(checkPayment(demoState(now), "eatingOut", chaat, now)).toMatchObject({ open: false, overPaise: 30000 });
    expect(checkPayment(demoState(now), "travel", metro, now).open).toBe(true);
  });
});
