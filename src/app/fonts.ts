import {
  Baloo_2, Baloo_Bhai_2, Baloo_Bhaina_2, Baloo_Chettan_2, Baloo_Da_2, Baloo_Paaji_2, Baloo_Tamma_2, Baloo_Tammudu_2, Baloo_Thambi_2, Hind,
} from "next/font/google";

const latin = Baloo_2({ variable: "--font-baloo", subsets: ["latin", "devanagari"] });
const body = Hind({ variable: "--font-hind", weight: ["400", "600", "700"], subsets: ["latin", "devanagari"] });

// Not preloaded: a phone fetches one of these only when its script is on screen.
const bn = Baloo_Da_2({ variable: "--font-bn", subsets: ["bengali"], preload: false });
const ta = Baloo_Thambi_2({ variable: "--font-ta", subsets: ["tamil"], preload: false });
const te = Baloo_Tammudu_2({ variable: "--font-te", subsets: ["telugu"], preload: false });
const gu = Baloo_Bhai_2({ variable: "--font-gu", subsets: ["gujarati"], preload: false });
const kn = Baloo_Tamma_2({ variable: "--font-kn", subsets: ["kannada"], preload: false });
const ml = Baloo_Chettan_2({ variable: "--font-ml", subsets: ["malayalam"], preload: false });
const pa = Baloo_Paaji_2({ variable: "--font-pa", subsets: ["gurmukhi"], preload: false });
const od = Baloo_Bhaina_2({ variable: "--font-od", subsets: ["oriya"], preload: false });

/** One type family across every script Phatak uses. */
export const FONT_VARIABLES = [latin, body, bn, ta, te, gu, kn, ml, pa, od].map(({ variable }) => variable).join(" ");
