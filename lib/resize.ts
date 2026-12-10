/** Shrinks a photo in the browser to a WebP no wider than `max` pixels, before it's uploaded. */
export async function toWebp(file: Blob, max: number, quality = 0.8): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / bmp.width);
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const out = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", quality));
  if (!out || out.type !== "image/webp") throw new Error("This browser can't prepare the photo. Try Chrome, Edge or Safari.");
  return out;
}
