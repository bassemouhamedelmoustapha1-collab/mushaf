import { describe, expect, it } from "vitest";
import { isCacheableAsset } from "./policy";

describe("isCacheableAsset", () => {
  it("caches build assets and icons", () => {
    expect(isCacheableAsset("/_next/static/chunks/app.js")).toBe(true);
    expect(isCacheableAsset("/icon.svg")).toBe(true);
    expect(isCacheableAsset("/pwa-icon-192")).toBe(true);
    expect(isCacheableAsset("/manifest.webmanifest")).toBe(true);
  });

  it("never caches pages, API calls or user areas", () => {
    expect(isCacheableAsset("/")).toBe(false);
    expect(isCacheableAsset("/tableau-de-bord")).toBe(false);
    expect(isCacheableAsset("/mushaf/1")).toBe(false);
    expect(isCacheableAsset("/api/anything")).toBe(false);
    expect(isCacheableAsset("/auth/callback")).toBe(false);
  });

  it("does not match a page whose name only looks like a static path", () => {
    expect(isCacheableAsset("/_next/static-but-not")).toBe(false);
  });
});
