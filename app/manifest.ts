import type { MetadataRoute } from "next";

/** Web app manifest (phase 9). Lets MUSHAF be installed on a phone or desktop. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MUSHAF — Lecture et mémorisation du Coran",
    short_name: "MUSHAF",
    description: "Une plateforme premium pour lire, apprendre, mémoriser et réviser le Saint Coran.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f8ef",
    theme_color: "#08482d",
    lang: "fr",
    icons: [
      { src: "/pwa-icon-192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon-512", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
