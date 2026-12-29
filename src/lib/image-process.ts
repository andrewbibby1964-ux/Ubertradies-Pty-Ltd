import sharp from "sharp";
import { detectPhotoType, type TradiePhotoType } from "./photos";

export const MAX_UPLOAD_PHOTO_BYTES = 12 * 1024 * 1024;
export const MAX_STORED_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_PHOTO_EDGE = 1600;

export type ProcessedPhoto = {
  bytes: Buffer;
  contentType: TradiePhotoType;
};

export async function processUploadedPhoto(input: Uint8Array): Promise<ProcessedPhoto | { error: string }> {
  if (input.length <= 0) return { error: "Choose a JPEG, PNG, or WebP photo." };
  if (input.length > MAX_UPLOAD_PHOTO_BYTES) {
    return { error: "Each photo must be a JPEG, PNG, or WebP image under 12 MB." };
  }
  const detected = detectPhotoType(input);
  if (!detected) return { error: "Each photo must be a JPEG, PNG, or WebP image." };

  try {
    const image = sharp(Buffer.from(input), { failOn: "none", animated: false }).rotate();
    const resized = image.resize({
      width: MAX_PHOTO_EDGE,
      height: MAX_PHOTO_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    });

    let output: Buffer;
    let contentType: TradiePhotoType = "image/jpeg";
    if (detected === "image/png") {
      output = await resized.png({ compressionLevel: 9 }).toBuffer();
      contentType = "image/png";
      if (output.length > MAX_STORED_PHOTO_BYTES) {
        output = await sharp(output).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
        contentType = "image/jpeg";
      }
    } else if (detected === "image/webp") {
      output = await resized.webp({ quality: 78 }).toBuffer();
      contentType = "image/webp";
      if (output.length > MAX_STORED_PHOTO_BYTES) {
        output = await sharp(output).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
        contentType = "image/jpeg";
      }
    } else {
      output = await resized.jpeg({ quality: 78, mozjpeg: true }).toBuffer();
      contentType = "image/jpeg";
    }

    if (output.length > MAX_STORED_PHOTO_BYTES) {
      output = await sharp(output)
        .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 68, mozjpeg: true })
        .toBuffer();
      contentType = "image/jpeg";
    }
    if (output.length > MAX_STORED_PHOTO_BYTES) {
      return { error: "That photo could not be compressed enough. Try a smaller image." };
    }
    return { bytes: output, contentType };
  } catch {
    return { error: "That photo could not be processed. Try another JPEG, PNG, or WebP image." };
  }
}

export function jpegHasExifMarker(bytes: Uint8Array): boolean {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return false;
  for (let i = 2; i < bytes.length - 1; i += 1) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xe1) return true;
    if (bytes[i] === 0xff && bytes[i + 1] === 0xda) return false;
  }
  return false;
}
