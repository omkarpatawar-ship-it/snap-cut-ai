import { APP_CONFIG } from './config';
import type { UploadedImageMeta } from '@/types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const MIME_LABELS: Record<string, string> = {
  'image/png': 'PNG',
  'image/jpeg': 'JPG / JPEG',
  'image/webp': 'WEBP',
};

/**
 * Inspects file magic bytes to prevent spoofed MIME types or invalid payloads.
 */
async function hasValidImageSignature(file: File): Promise<boolean> {
  try {
    const buffer = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 4) return false;

    // PNG: 89 50 4E 47
    const isPng =
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    // JPEG: FF D8 FF
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    // WEBP: RIFF....WEBP
    const isWebp =
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;

    return isPng || isJpeg || isWebp;
  } catch {
    return false;
  }
}

export async function validateImageFile(file: File): Promise<ValidationResult> {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = APP_CONFIG.allowedExtensions.some((ext) =>
    lowerName.endsWith(ext)
  );

  if (!hasAllowedExtension) {
    return {
      valid: false,
      error: 'Unsupported file extension. Please upload a PNG, JPG, JPEG, or WEBP image.',
    };
  }

  if (
    !APP_CONFIG.allowedMimeTypes.includes(
      file.type as (typeof APP_CONFIG.allowedMimeTypes)[number]
    )
  ) {
    return {
      valid: false,
      error: `Invalid MIME type (${file.type || 'unknown'}). Allowed formats: PNG, JPG, JPEG, WEBP.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected image file is empty.' };
  }

  if (file.size > APP_CONFIG.maxFileSizeBytes) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the ${APP_CONFIG.maxFileSizeMb} MB limit.`,
    };
  }

  const signatureOk = await hasValidImageSignature(file);
  if (!signatureOk) {
    return {
      valid: false,
      error: 'File contents do not match a valid PNG, JPEG, or WEBP image header.',
    };
  }

  return { valid: true };
}

export function loadImageMetadata(file: File): Promise<UploadedImageMeta> {
  return new Promise((resolve, reject) => {
    const previewUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      resolve({
        file,
        previewUrl,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      reject(new Error('Could not decode image dimensions. The file may be corrupted.'));
    };

    img.src = previewUrl;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatMimeLabel(mimeType: string): string {
  return MIME_LABELS[mimeType] ?? mimeType.toUpperCase();
}
