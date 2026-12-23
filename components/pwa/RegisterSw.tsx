"use client";

import { useEffect } from "react";

/** Registers /sw.js in production only. In development, no worker is installed. */
export function RegisterSw() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline caching is optional: a failed registration must not break the app.
    });
  }, []);
  return null;
}
