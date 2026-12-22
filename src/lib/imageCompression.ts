export interface CompressionOptions {
  /** Maximum width or height in pixels (aspect ratio preserved). Default: 1920 */
  maxDimension?: number;
  /** Output quality between 0.1 and 1.0. Default: 0.82 */
  quality?: number;
  /** Preferred output MIME type. Default: 'image/webp' */
  mimeType?: 'image/webp' | 'image/jpeg';
}

export interface CompressionResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  width: number;
  height: number;
  skipped: boolean;
}

export type CompressionPresetKey = 'light' | 'balanced' | 'high';

export const COMPRESSION_PRESETS: Record<
  CompressionPresetKey,
  { label: string; maxDimension: number; quality: number }
> = {
  light: { label: 'Ringan (1280px · 72%)', maxDimension: 1280, quality: 0.72 },
  balanced: { label: 'Seimbang (1920px · 82%)', maxDimension: 1920, quality: 0.82 },
  high: { label: 'Tinggi (2400px · 90%)', maxDimension: 2400, quality: 0.9 },
};

const SKIP_TYPES = new Set(['image/svg+xml', 'image/gif']);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 100 ? 1 : 0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

async function loadImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close(),
    };
  }

  return await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gagal membaca file gambar untuk dikompres.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses and resizes an image file in the browser using HTML5 Canvas.
 * Never returns a larger file than the input and skips SVG/GIF to preserve vectors & animation.
 */
export async function compressImage(
  file: File,
  options: CompressionOptions = {},
): Promise<CompressionResult> {
  const originalSize = file.size;

  if (!file.type.startsWith('image/') || SKIP_TYPES.has(file.type)) {
    return {
      file,
      originalSize,
      compressedSize: originalSize,
      savedPercent: 0,
      width: 0,
      height: 0,
      skipped: true,
    };
  }

  const maxDimension = options.maxDimension ?? 1920;
  const quality = Math.min(1, Math.max(0.1, options.quality ?? 0.82));
  const preferredType = options.mimeType ?? 'image/webp';

  const { source, width: srcW, height: srcH, cleanup } = await loadImageSource(file);
  try {
    let targetW = srcW;
    let targetH = srcH;

    if (srcW > maxDimension || srcH > maxDimension) {
      const scale = maxDimension / Math.max(srcW, srcH);
      targetW = Math.max(1, Math.round(srcW * scale));
      targetH = Math.max(1, Math.round(srcH * scale));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung Canvas 2D untuk kompresi gambar.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, targetW, targetH);

    let blob = await canvasToBlob(canvas, preferredType, quality);
    let outputType: string = preferredType;

    // Fallback to JPEG if WebP encoding isn't supported by the browser.
    if (!blob || (preferredType === 'image/webp' && blob.type !== 'image/webp')) {
      outputType = 'image/jpeg';
      blob = await canvasToBlob(canvas, outputType, quality);
    }

    if (!blob || blob.size >= originalSize) {
      return {
        file,
        originalSize,
        compressedSize: originalSize,
        savedPercent: 0,
        width: srcW,
        height: srcH,
        skipped: true,
      };
    }

    const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    const compressedFile = new File([blob], `${baseName}.${ext}`, {
      type: outputType,
      lastModified: Date.now(),
    });

    const savedPercent = Math.round(((originalSize - compressedFile.size) / originalSize) * 100);
    return {
      file: compressedFile,
      originalSize,
      compressedSize: compressedFile.size,
      savedPercent,
      width: targetW,
      height: targetH,
      skipped: false,
    };
  } finally {
    cleanup();
  }
}
