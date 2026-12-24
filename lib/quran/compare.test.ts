import { describe, expect, it } from "vitest";
import { compareRecitation, normalizeArabic, tokenize } from "./compare";

describe("normalizeArabic", () => {
  it("removes diacritics so vocalised and plain text match", () => {
    expect(normalizeArabic("بِسْمِ ٱللَّهِ")).toBe(normalizeArabic("بسم الله"));
  });

  it("unifies alef forms and ya/alef maqsura", () => {
    expect(normalizeArabic("إِلَىٰ")).toBe(normalizeArabic("الي"));
    expect(normalizeArabic("أَحَد")).toBe(normalizeArabic("احد"));
  });

  it("returns no tokens for empty input", () => {
    expect(tokenize("   ")).toEqual([]);
  });
});

describe("compareRecitation", () => {
  const verses = [{ text: "قُلْ هُوَ ٱللَّهُ أَحَدٌ" }, { text: "ٱللَّهُ ٱلصَّمَدُ" }];

  it("finds every word when the recitation is complete", () => {
    const result = compareRecitation(verses, "قل هو الله احد الله الصمد");
    expect(result.missing).toBe(0);
    expect(result.found).toBe(6);
  });

  it("flags a word that was not said, with its verse index", () => {
    const result = compareRecitation(verses, "قل هو الله احد الصمد");
    const missing = result.checks.filter((c) => !c.found);
    expect(missing.map((c) => c.word)).toEqual(["الله"]);
    expect(missing[0]?.verseIndex).toBe(1);
  });

  it("ignores extra words in the recitation without shifting the others", () => {
    const result = compareRecitation(verses, "قل يا هو الله احد الله الصمد");
    expect(result.missing).toBe(0);
  });

  it("reports everything missing when nothing was heard", () => {
    const result = compareRecitation(verses, "");
    expect(result.found).toBe(0);
    expect(result.missing).toBe(6);
  });
});
