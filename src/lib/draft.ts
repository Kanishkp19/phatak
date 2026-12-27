import type { Category } from "./categories";
import type { UpiLink } from "./upiLink";

/** A payment being decided, before it is sent. */
export type Draft = {
  id: string;
  link: UpiLink;
  category: Category;
  paise: number;
  /** Money coming from another budget, once the person agrees. */
  move: { from: Category; paise: number } | null;
};

const DEMO_SHOPS = [
  "upi://pay?pa=chaat.demo@phatak&pn=Sharma Chaat Corner&am=450&mc=5812",
  "upi://pay?pa=metro.demo@phatak&pn=City Metro Recharge&am=200&mc=4111",
];

/** The budget each demo shop comes out of, so the list can show what is left there. */
export const DEMO_BUDGETS: Readonly<Record<string, Category>> = { "chaat.demo@phatak": "eatingOut", "metro.demo@phatak": "travel" };

/** Text of the made-up codes used in the demo. They pay nobody. */
export const DEMO_CODES: readonly string[] = DEMO_SHOPS;
