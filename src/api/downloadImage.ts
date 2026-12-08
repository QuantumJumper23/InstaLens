// Archive cards are small. Cap the longest edge at 640px and use 88% WebP quality
// to reduce the work of decoding photos while scrolling.
const MAX_THUMBNAIL_EDGE = 640;
const THUMBNAIL_QUALITY = 0.88;

async function makeThumbnail(photo: Blob): Promise<Blob> {
  if (photo.type !== "image/jpeg" && photo.type !== "image/png") return photo;

  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(photo);
    const scale = Math.min(1, MAX_THUMBNAIL_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = new OffscreenCanvas(
      Math.max(1, Math.round(bitmap.width * scale)),
      Math.max(1, Math.round(bitmap.height * scale))
    );
    const context = canvas.getContext("2d");
    if (!context) return photo;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const thumbnail = await canvas.convertToBlob({ type: "image/webp", quality: THUMBNAIL_QUALITY });
    return thumbnail.size < photo.size ? thumbnail : photo;
  } catch {
    return photo;
  } finally {
    bitmap?.close();
  }
}

export async function downloadImage(url: string): Promise<Blob | null> {
  if (!url) return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return await makeThumbnail(await response.blob());
  } catch {
    return null;
  }
}
