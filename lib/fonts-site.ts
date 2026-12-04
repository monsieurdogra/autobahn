import { Instrument_Sans, Manrope, Plus_Jakarta_Sans } from "next/font/google";

/** One plain sans per home. Home 1: Manrope. Home 2: Plus Jakarta Sans. Home 3: Instrument Sans. */
export const f1 = Manrope({ subsets: ["latin"], variable: "--f-1", display: "swap" });
export const f2 = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--f-2", display: "swap" });
export const f3 = Instrument_Sans({ subsets: ["latin"], variable: "--f-3", display: "swap" });
export const siteFonts = `${f1.variable} ${f2.variable} ${f3.variable}`;
