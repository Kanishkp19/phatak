import jsQR from "jsqr";
import QRCode from "qrcode";
import { describe, expect, it } from "vitest";

import { formatRupees, toPaise } from "./money";
import { parseUpiLink, withAmount } from "./upiLink";

const shop = "upi://pay?pa=shop.test@okbank&pn=Sri%20Balaji%20Tiffins&mc=5812";

function parsed(text: string) {
  const link = parseUpiLink(text);
  if (!link) throw new Error(`expected a link: ${text}`);
  return link;
}

describe("parseUpiLink", () => {
  it("should read the payee", () => {
    expect(parsed(shop)).toMatchObject({ upiId: "shop.test@okbank", name: "Sri Balaji Tiffins", amountPaise: null, isSigned: false, shopCode: "5812" });
  });
  it("should accept capitals, plain spaces and signed codes", () => {
    expect(parsed("UPI://PAY?pa=a.b@ybl&pn=A B Store").name).toBe("A B Store");
    expect(parsed(`${shop}&sign=MEUCIQ==`).isSigned).toBe(true);
  });
  it.each([
    "", "https://example.com", "javascript:alert(1)", "upi://mandate?pa=a.b@ybl", "upi://pay?pn=NoId",
    "upi://pay?pa=not-an-id", "upi://pay?pa=a.b@ybl&pn=%ZZ", "upi://pay?pa=a.b@ybl&PA=other@ybl",
    "upi://pay?pa=a.b@ybl#x", "upi://pay?pa=a.b@ybl&am=-5", "upi://pay?pa=a.b@ybl&am=1e5",
    `upi://pay?pa=a.b@ybl&pn=${"x".repeat(3000)}`,
  ])("should reject %.50s", (text) => expect(parseUpiLink(text)).toBeNull());
});

describe("amounts", () => {
  it("should turn rupees into whole paise", () => {
    expect(["1", "12.5", "0.07", "999999.99"].map(toPaise)).toEqual([100, 1250, 7, 99999999]);
  });
  it("should reject zero, negatives and words", () => {
    expect(["0", "0.00", "-1", "1.234", "abc", "", "1000000"].map(toPaise)).toEqual(Array(7).fill(null));
  });
  it("should show rupees the Indian way", () => {
    expect([12000000, 1250, -30000, 0].map(formatRupees)).toEqual(["₹1,20,000", "₹12.50", "-₹300", "₹0"]);
  });
  it("should add an amount only when missing", () => {
    expect(withAmount(parsed(shop), 100)).toBe(`${shop}&am=1.00&cu=INR`);
    expect(withAmount(parsed(`${shop}&am=&cu=INR`), 1205)).toBe(`${shop}&am=12.05&cu=INR`);
    expect(withAmount(parsed(`${shop}&am=50`), 100)).toBe(`${shop}&am=50`);
  });
});

it("should make a QR code that reads back as the same link", () => {
  const link = withAmount(parsed(shop), 100);
  const { size, data } = QRCode.create(link, { errorCorrectionLevel: "M" }).modules;
  const scale = 4;
  const side = (size + 8) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < size * scale; y++) for (let x = 0; x < size * scale; x++) {
    if (!data[Math.floor(y / scale) * size + Math.floor(x / scale)]) continue;
    pixels.fill(0, ((y + 16) * side + x + 16) * 4, ((y + 16) * side + x + 16) * 4 + 3);
  }
  expect(jsQR(pixels, side, side)?.data).toBe(link);
});
