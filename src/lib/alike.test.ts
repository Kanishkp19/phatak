import { describe, expect, it } from "vitest";

import { alike } from "./alike";
import { LANGUAGES } from "./languages";
import { LOCALES } from "./locales";
import { reminderLine } from "./reminderLine";

describe("alike", () => {
  it("should ignore punctuation and capitals", () => {
    expect(alike("This is my own voice.", "this is my own voice")).toBe(1);
  });

  it("should score different sentences low", () => {
    expect(alike(LOCALES.en.strings.futureConsent, "Hello, please send the money to my account before five.")).toBeLessThan(0.4);
  });

  it("should give 0 when nothing was heard", () => {
    expect(alike("", "")).toBe(0);
    expect(alike("This is my own voice.", "")).toBe(0);
  });
});

describe("reminderLine", () => {
  // The copied voice adds stray sounds wherever it pauses.
  it.each(LANGUAGES)("should have no pause in the middle in %s", (id) => {
    expect(reminderLine(id, "Goa, trip. 2027!").slice(0, -1)).not.toMatch(/[,.;:!?।]/);
  });

  it("should keep the name of the resolution", () => {
    expect(reminderLine("en", "Goa trip")).toBe("Skip this one today and we get closer to our Goa trip.");
  });
});
