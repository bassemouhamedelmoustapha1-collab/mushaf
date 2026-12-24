import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Amiri, Inter } from "next/font/google";
import { caveat, interTight } from "./fonts";
import { RegisterSw } from "../components/pwa/RegisterSw";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MUSHAF — Lecture et mémorisation du Coran",
  description:
    "Une plateforme premium pour lire, apprendre, mémoriser et réviser le Saint Coran.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4eb" },
    { media: "(prefers-color-scheme: dark)", color: "#151916" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      data-theme="light"
      className={`${inter.variable} ${amiri.variable} ${interTight.variable} ${caveat.variable}`}
    >
      <body>
        {children}
        <RegisterSw />
        <Analytics />
      </body>
    </html>
  );
}
