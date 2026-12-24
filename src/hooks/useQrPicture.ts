"use client";

import { useEffect, useState } from "react";

import { makeQrPicture } from "@/lib/qrPicture";

type Picture = { text: string; file: File; url: string };

/**
 * Draws the QR picture ahead of time, because browsers only open the share menu
 * straight after a tap.
 * @param text the payment link
 * @returns the picture, or null while it is being drawn
 */
export function useQrPicture(text: string): Picture | null {
  const [picture, setPicture] = useState<Picture | null>(null);
  useEffect(() => {
    let stale = false;
    let url = "";
    makeQrPicture(text)
      .then((file) => {
        if (stale) return;
        url = URL.createObjectURL(file);
        setPicture({ text, file, url });
      })
      .catch((error: unknown) => console.error("[qr picture]", error));
    return () => {
      stale = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [text]);
  return picture?.text === text ? picture : null;
}
