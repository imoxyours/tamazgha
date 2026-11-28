import { randomUUID } from "crypto";
import { put } from "@vercel/blob";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type UploadErrorCode = "empty" | "type" | "size" | "config" | "failed";

export class UploadError extends Error {
  code: UploadErrorCode;
  constructor(code: UploadErrorCode, message: string) {
    super(message);
    this.name = "UploadError";
    this.code = code;
  }
}

const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function sniff(b: Uint8Array): string | null {
  const ascii = (start: number, length: number) => String.fromCharCode(...b.slice(start, start + length));
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b.length >= 8 &&
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a
  ) return "image/png";
  if (b.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "image/webp";
  return null;
}

export async function uploadImage(file: File | null | undefined, folder = "community"): Promise<string> {
  if (!file || file.size === 0) throw new UploadError("empty", "الصورة مطلوبة.");
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError("size", "حجم الصورة يجب ألا يتجاوز 4MB.");

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new UploadError("config", "رفع الصور غير مفعّل حاليا.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length > MAX_IMAGE_BYTES) throw new UploadError("size", "حجم الصورة يجب ألا يتجاوز 4MB.");

  // نتحقق من محتوى الملف الفعلي، ولا نثق بنوع الملف الذي يرسله المتصفح
  const type = sniff(bytes);
  if (!type || !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(type)) {
    throw new UploadError("type", "الصيغ المقبولة: JPG أو PNG أو WebP.");
  }

  try {
    const blob = await put(`${folder}/${randomUUID()}.${EXTENSION[type]}`, Buffer.from(bytes), {
      access: "public",
      contentType: type,
      token,
    });
    return blob.url;
  } catch {
    throw new UploadError("failed", "تعذر رفع الصورة، أعد المحاولة لاحقا.");
  }
}