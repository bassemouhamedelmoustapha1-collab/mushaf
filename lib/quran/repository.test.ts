import { describe, expect, it } from "vitest";
import { HIZB_COUNT, JUZ_COUNT, PAGE_COUNT, SURAH_COUNT, notImportedRepository, parseRange, parseSurahParam, surahNumbers } from "./repository";

describe("parseSurahParam", () => {
  it("accepts surahs 1 to 114", () => {
    expect(parseSurahParam("1")).toBe(1);
    expect(parseSurahParam("114")).toBe(114);
  });

  it("rejects out-of-range and malformed values", () => {
    expect(parseSurahParam("0")).toBeNull();
    expect(parseSurahParam("115")).toBeNull();
    expect(parseSurahParam("1.5")).toBeNull();
    expect(parseSurahParam("abc")).toBeNull();
    expect(parseSurahParam("")).toBeNull();
  });
});

describe("parseRange", () => {
  it("uses the given maximum for pages, juz and hizb", () => {
    expect(parseRange("604", PAGE_COUNT)).toBe(604);
    expect(parseRange("605", PAGE_COUNT)).toBeNull();
    expect(parseRange("30", JUZ_COUNT)).toBe(30);
    expect(parseRange("0", HIZB_COUNT)).toBeNull();
  });
});

describe("surahNumbers", () => {
  it("lists all 114 surahs in order", () => {
    const list = surahNumbers();
    expect(list).toHaveLength(SURAH_COUNT);
    expect(list[0]).toBe(1);
    expect(list[113]).toBe(114);
  });
});

describe("notImportedRepository", () => {
  it("reports missing data and returns no surahs", async () => {
    const status = await notImportedRepository.status();
    expect(status.state).toBe("not_imported");
    expect(await notImportedRepository.listSurahs()).toEqual([]);
    expect(await notImportedRepository.getSurah(1)).toBeNull();
  });
});
