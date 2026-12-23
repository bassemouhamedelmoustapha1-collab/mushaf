/**
 * Which requests the service worker may cache (phase 9).
 *
 * Only build assets and icons are cached. Pages, API calls, Supabase traffic
 * and user data are never cached, so sign-in state and progress stay fresh.
 * public/sw.js applies the same rule; keep the two lists in step.
 */

const STATIC_PREFIXES = ["/_next/static/"];
const STATIC_FILES = new Set(["/icon.svg", "/pwa-icon-192", "/pwa-icon-512", "/manifest.webmanifest"]);

export function isCacheableAsset(pathname: string): boolean {
  if (STATIC_FILES.has(pathname)) return true;
  return STATIC_PREFIXES.some((p) => pathname.startsWith(p));
}
