/** Every budget a payment can belong to, in display order. */
export const CATEGORY_IDS = [
  "rent", "groceries", "eatingOut", "travel", "bills", "health", "shopping", "fun", "people", "savings",
] as const;

export type Category = (typeof CATEGORY_IDS)[number];
export type Language = "en" | "hi";

export const CATEGORY_NAMES: Record<Language, Record<Category, string>> = {
  en: {
    rent: "Rent and home", groceries: "Groceries", eatingOut: "Eating out", travel: "Travel", bills: "Bills and recharge",
    health: "Health", shopping: "Shopping", fun: "Fun", people: "Family and friends", savings: "Savings and goals",
  },
  hi: {
    rent: "किराया और घर", groceries: "राशन", eatingOut: "बाहर का खाना", travel: "आना-जाना", bills: "बिल और रिचार्ज",
    health: "दवा और इलाज", shopping: "खरीदारी", fun: "मौज-मस्ती", people: "परिवार और दोस्त", savings: "बचत और सपने",
  },
};

/** The barrier never closes for these. */
export const ALWAYS_OPEN: readonly Category[] = ["health"];

/** Money is never moved out of these, because missing them causes real trouble. */
export const PROTECTED: readonly Category[] = ["rent", "bills", "health"];
