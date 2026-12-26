import type { MetadataRoute } from "next";

const PAPER = "#FFF8EC";

/** Lets people add Phatak to their home screen and open it like any other app. */
export default function manifest(): MetadataRoute.Manifest {
  const icon = (size: number, purpose: "any" | "maskable") => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return {
    name: "Phatak",
    short_name: "Phatak",
    description: "A budget barrier for your UPI payments.",
    start_url: "/",
    display: "standalone",
    background_color: PAPER,
    theme_color: PAPER,
    icons: [icon(192, "any"), icon(512, "any"), icon(512, "maskable")],
  };
}
