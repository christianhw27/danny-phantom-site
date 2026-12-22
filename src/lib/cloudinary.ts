import { compressImage, type CompressionOptions, type CompressionResult } from './imageCompression';

const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined)?.trim();
const uploadPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined)?.trim();

export const isCloudinaryConfigured = Boolean(
  cloudName &&
    uploadPreset &&
    !cloudName.includes('your-cloud-name') &&
    !uploadPreset.includes('your-unsigned-upload-preset'),
);

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  compression?: CompressionResult;
}

export interface UploadOptions {
  folder?: string;
  onProgress?: (percent: number) => void;
  /** Compress image client-side before uploading. Default: true */
  compress?: boolean;
  compressionOptions?: CompressionOptions;
}

export async function uploadToCloudinary(
  file: File,
  folderOrOptions: string | UploadOptions = 'goblog',
  onProgressLegacy?: (percent: number) => void,
): Promise<CloudinaryUploadResult> {
  const options: UploadOptions =
    typeof folderOrOptions === 'string'
      ? { folder: folderOrOptions, onProgress: onProgressLegacy, compress: true }
      : folderOrOptions;

  const folder = options.folder ?? 'goblog';
  const onProgress = options.onProgress;
  const shouldCompress = options.compress !== false;

  if (!isCloudinaryConfigured) {
    throw new Error(
      'Cloudinary belum dikonfigurasi. Isi VITE_CLOUDINARY_CLOUD_NAME dan VITE_CLOUDINARY_UPLOAD_PRESET (unsigned preset) di file .env.',
    );
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, WebP, GIF, dll).');
  }

  let fileToUpload = file;
  let compression: CompressionResult | undefined;

  if (shouldCompress) {
    try {
      compression = await compressImage(file, options.compressionOptions);
      fileToUpload = compression.file;
    } catch {
      // If client-side compression fails, fall back to uploading the original file.
      fileToUpload = file;
    }
  }

  const maxBytes = 10 * 1024 * 1024;
  if (fileToUpload.size > maxBytes) {
    throw new Error('Ukuran gambar maksimal 10MB (bahkan setelah kompresi).');
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName!)}/image/upload`;
  const formData = new FormData();
  formData.append('file', fileToUpload);
  formData.append('upload_preset', uploadPreset!);
  if (folder) {
    formData.append('folder', folder);
  }

  return await new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
          resolve({
            secureUrl: data.secure_url,
            publicId: data.public_id,
            width: data.width,
            height: data.height,
            format: data.format,
            bytes: data.bytes,
            compression,
          });
        } else {
          reject(new Error(data?.error?.message || `Upload Cloudinary gagal (HTTP ${xhr.status}).`));
        }
      } catch {
        reject(new Error(`Response Cloudinary tidak valid (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Gagal terhubung ke server Cloudinary. Periksa koneksi internet kamu.'));
    };

    xhr.send(formData);
  });
}

/**
 * Adds f_auto,q_auto optimization to Cloudinary URLs while leaving local/external URLs untouched.
 */
export function optimizeImageUrl(url: string | null | undefined, width?: number): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  if (url.includes('/upload/f_auto')) return url;
  const transform = width ? `f_auto,q_auto,w_${width},c_limit` : 'f_auto,q_auto';
  return url.replace('/upload/', `/upload/${transform}/`);
}
