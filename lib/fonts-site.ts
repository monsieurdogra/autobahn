import { Manrope, Plus_Jakarta_Sans } from "next/font/google";

/** The site's face is Manrope; the dashboard uses Plus Jakarta Sans. */
export const f1 = Manrope({ subsets: ["latin"], variable: "--f-1", display: "swap" });
export const f2 = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--f-2", display: "swap" });
export const siteFonts = f1.variable;
