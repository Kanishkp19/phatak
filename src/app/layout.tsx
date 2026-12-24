import type { Metadata, Viewport } from "next";
import { Baloo_2, Hind } from "next/font/google";

import "./globals.css";

const display = Baloo_2({ variable: "--font-baloo", subsets: ["latin", "devanagari"] });
const body = Hind({ variable: "--font-hind", weight: ["400", "600", "700"], subsets: ["latin", "devanagari"] });

export const metadata: Metadata = {
  title: "Phatak",
  description: "A budget barrier for your UPI payments.",
};

export const viewport: Viewport = { themeColor: "#FFF8EC" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
