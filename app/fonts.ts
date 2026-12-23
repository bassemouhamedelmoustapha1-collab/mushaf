import { Caveat, Inter, Inter_Tight } from "next/font/google";

export const interTight = Inter_Tight({ subsets: ["latin"], weight: ["700"], variable: "--font-inter-tight", display: "swap" });
export const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-rm-inter", display: "swap" });
export const caveat = Caveat({ subsets: ["latin"], weight: ["600"], variable: "--font-caveat", display: "swap" });
