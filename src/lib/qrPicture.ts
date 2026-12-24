import QRCode from "qrcode";

const PICTURE_SIZE = 800;
const QUIET_ZONE = 4;

/**
 * Draws a payment link as a QR picture file that can be shared with a payment app.
 * @param text the upi://pay link
 * @returns a PNG file
 * @throws if the browser cannot draw the picture
 */
export async function makeQrPicture(text: string): Promise<File> {
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, text, { width: PICTURE_SIZE, margin: QUIET_ZONE, errorCorrectionLevel: "M" });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The browser could not draw the QR picture");
  return new File([blob], "payment-qr.png", { type: "image/png" });
}
