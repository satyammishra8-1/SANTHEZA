import ImageKit from 'imagekit';
import multer from 'multer';
import {env} from '../config/env.js';
import {AppError} from '../utils/errors.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_LISTING_IMAGES = 5;

function getImageKitClient(): ImageKit {
  const {publicKey, privateKey, urlEndpoint} = env.imagekit;
  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new AppError(
      'Image upload service (ImageKit) is not configured on the server. Please set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT.',
      503,
      'IMAGEKIT_NOT_CONFIGURED'
    );
  }
  return new ImageKit({
    publicKey,
    privateKey,
    urlEndpoint,
  });
}

export const uploadImagesMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: MAX_LISTING_IMAGES,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new AppError('Only JPG, PNG, and WebP images are supported.', 400));
      return;
    }
    cb(null, true);
  },
});

export interface UploadedImageResult {
  url: string;
  fileId: string;
}

export async function uploadImageBuffer(
  file: Express.Multer.File
): Promise<UploadedImageResult> {
  const ik = getImageKitClient();
  const ext =
    file.mimetype === 'image/png'
      ? 'png'
      : file.mimetype === 'image/webp'
        ? 'webp'
        : 'jpg';
  const fileName = `listing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const res = await ik.upload({
      file: file.buffer,
      fileName,
      folder: '/santheza/listings',
      useUniqueFileName: true,
    });
    return {
      url: res.url,
      fileId: res.fileId,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    const msg = error instanceof Error ? error.message : 'Image upload failed.';
    throw new AppError(`ImageKit upload failed: ${msg}`, 502);
  }
}

export async function deleteImageKitFile(fileId: string): Promise<void> {
  if (!fileId) return;
  const {publicKey, privateKey, urlEndpoint} = env.imagekit;
  if (!publicKey || !privateKey || !urlEndpoint) return;

  try {
    const ik = new ImageKit({publicKey, privateKey, urlEndpoint});
    await ik.deleteFile(fileId);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.warn(`[imagekit] Failed to delete file ${fileId}: ${msg}`);
  }
}
