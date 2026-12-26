const MAX_SIDE = 1600;
const QUALITY = 0.85;

/**
 * Makes a phone photo small enough to send. Redrawing it also drops hidden details such as where it was taken.
 * @param file any picture the browser can open
 * @returns a JPG no larger than 1600 pixels on its longest side
 * @throws if the browser cannot open the picture
 */
export async function shrinkPicture(file: File): Promise<File> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot redraw pictures");
  // See-through pictures would otherwise turn black as a JPG.
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", QUALITY));
  if (!blob) throw new Error("This browser cannot save pictures");
  return new File([blob], "bill.jpg", { type: "image/jpeg" });
}
