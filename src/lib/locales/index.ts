import type { Language } from "../languages";

import bn from "./bn.json";
import { en, type Locale } from "./en";
import gu from "./gu.json";
import { hi } from "./hi";
import kn from "./kn.json";
import ml from "./ml.json";
import mr from "./mr.json";
import od from "./od.json";
import pa from "./pa.json";
import ta from "./ta.json";
import te from "./te.json";

/** Every word Phatak shows or says, by language. */
export const LOCALES: Record<Language, Locale> = { en, hi, bn, ta, te, mr, gu, kn, ml, pa, od };
