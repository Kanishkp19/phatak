import "server-only";

import { CATEGORY_IDS, type Category } from "@/lib/categories";

import { pickOne } from "./sarvam";

const SURE_ENOUGH = 0.75;

const COVERS: Record<Category | "unclear", string> = {
  rent: "House rent, landlord, society maintenance, furniture, house repairs",
  groceries: "Kirana or general store, supermarket, vegetables, fruit, milk, dairy",
  eatingOut: "Restaurant, tiffin, tea stall, cafe, sweets, bakery, bar, food delivery",
  travel: "Auto, taxi, metro, bus, train, flight, petrol pump, parking, vehicle repair",
  bills: "Electricity, water, gas, mobile recharge, internet, insurance, school fees",
  health: "Pharmacy, medical store, clinic, hospital, diagnostic lab",
  shopping: "Clothes, shoes, electronics, books, cosmetics, online shopping",
  fun: "Cinema, games, streaming, events, gym, salon, hobbies",
  people: "A person's own name with no business word, so money to family or a friend",
  savings: "Investment, mutual fund, deposit, savings or a goal",
  unclear: "A business whose name does not show what it sells",
};

/**
 * Guesses which budget a payment belongs to.
 * @param payee the name in the QR code
 * @param shopCode the payment network's shop type, if the code has one
 * @returns the category, or null when it is not sure enough and the person should choose
 * @throws if Sarvam fails
 */
export async function sortPayment(payee: string, shopCode: string | null): Promise<Category | null> {
  const { choice, probability } = await pickOne(
    { payee_name: payee, merchant_category_code: shopCode ?? "not given" },
    "This is a UPI payment in India. Which household budget does it belong to?",
    COVERS,
  );
  return probability >= SURE_ENOUGH ? CATEGORY_IDS.find((id) => id === choice) ?? null : null;
}
