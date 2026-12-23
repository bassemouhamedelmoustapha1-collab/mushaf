// MUSHAF service worker (phase 9).
// Caches build assets and icons only. Pages, API calls and user data go to the
// network untouched. Rule mirrors lib/pwa/policy.ts: keep both in step.

const CACHE = "mushaf-static-v1";
const STATIC_PREFIXES = ["/_next/static/"];
const STATIC_FILES = new Set(["/icon.svg", "/pwa-icon-192", "/pwa-icon-512", "/manifest.webmanifest"]);

function isCacheable(pathname) {
  if (STATIC_FILES.has(pathname)) return true;
  return STATIC_PREFIXES.some((p) => pathname.startsWith(p));
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!isCacheable(url.pathname)) return;

  // Cache first for static files: they are immutable (hashed names) or rarely change.
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    }),
  );
});
