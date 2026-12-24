/**
 * Compares a recognised transcript with the expected Quran text, word by word.
 * It reports which expected words were found, in order. It produces no score:
 * the counts come straight from the transcript, and recognition can be wrong.
 */

// Tashkil (harakat), tatweel, Quranic annotation marks and stop signs.
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
// Anything that is not a letter, a digit or whitespace.
const NON_WORD = /[^\p{L}\p{N}\s]/gu;

/** Normalises Arabic for comparison: no diacritics, one form per letter. */
export function normalizeArabic(input: string): string {
  return input
    .normalize("NFC")
    .replace(MARKS, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(NON_WORD, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(input: string): string[] {
  const normalized = normalizeArabic(input);
  return normalized === "" ? [] : normalized.split(" ");
}

export interface ExpectedVerse {
  text: string;
}

export interface WordCheck {
  word: string;
  /** Index of the verse in the list passed to compareRecitation. */
  verseIndex: number;
  found: boolean;
}

export interface Comparison {
  checks: WordCheck[];
  found: number;
  missing: number;
}

/**
 * Aligns the transcript against the expected words (longest common subsequence),
 * so an extra or missing word does not shift every following word.
 */
export function compareRecitation(expected: ExpectedVerse[], transcript: string): Comparison {
  const expectedWords = expected.flatMap((verse, verseIndex) =>
    tokenize(verse.text).map((word) => ({ word, verseIndex })),
  );
  const heard = tokenize(transcript);
  const n = expectedWords.length;
  const m = heard.length;

  // lcs[i][j] = length of the common subsequence of expected[i..] and heard[j..].
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      const word = expectedWords[i]?.word;
      if (word !== undefined && word === heard[j]) {
        lcs[i]![j] = (lcs[i + 1]?.[j + 1] ?? 0) + 1;
      } else {
        lcs[i]![j] = Math.max(lcs[i + 1]?.[j] ?? 0, lcs[i]?.[j + 1] ?? 0);
      }
    }
  }

  const found = new Array<boolean>(n).fill(false);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    const word = expectedWords[i]?.word;
    if (word !== undefined && word === heard[j] && lcs[i]![j] === (lcs[i + 1]?.[j + 1] ?? 0) + 1) {
      found[i] = true;
      i++;
      j++;
    } else if ((lcs[i + 1]?.[j] ?? 0) >= (lcs[i]?.[j + 1] ?? 0)) {
      i++;
    } else {
      j++;
    }
  }

  const checks: WordCheck[] = expectedWords.map((w, k) => ({
    word: w.word,
    verseIndex: w.verseIndex,
    found: found[k] === true,
  }));
  const foundCount = checks.filter((c) => c.found).length;
  return { checks, found: foundCount, missing: checks.length - foundCount };
}
