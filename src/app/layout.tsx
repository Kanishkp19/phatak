import type { Metadata, Viewport } from "next";

import { FONT_VARIABLES } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Phatak",
  description: "A budget barrier for your UPI payments.",
};

export const viewport: Viewport = { themeColor: "#FFF8EC" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={FONT_VARIABLES}>
      <body>{children}</body>
    </html>
  );
}
