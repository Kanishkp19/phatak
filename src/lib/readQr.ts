import jsQR from "jsqr";

const MAX_SIDE = 1000;

/**
 * Looks for a QR code in a video frame or picture.
 * @param source what to look at
 * @param width its width in pixels
 * @param height its height in pixels
 * @param canvas a canvas to reuse between frames
 * @returns the text inside the code, or null if none is visible
 */
export function readQr(source: CanvasImageSource, width: number, height: number, canvas: HTMLCanvasElement): string | null {
  if (!width || !height) return null;
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(data, canvas.width, canvas.height)?.data || null;
}
