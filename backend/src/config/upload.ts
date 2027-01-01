import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {v2 as cloudinary} from 'cloudinary';
import multer from 'multer';
import {env} from '../config/env.js';
import {AppError} from '../utils/errors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const hasCloudinary =
  Boolean(env.cloudinary.cloudName) &&
  Boolean(env.cloudinary.apiKey) &&
  Boolean(env.cloudinary.apiSecret);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_LISTING_IMAGES = 5;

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
  publicId?: string;
}

export async function uploadImageBuffer(
  file: Express.Multer.File
): Promise<UploadedImageResult> {
  if (hasCloudinary) {
    const result = await new Promise<{secure_url: string; public_id: string}>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'santheza/listings',
            resource_type: 'image',
            transformation: [{width: 1400, crop: 'limit', quality: 'auto'}],
          },
          (error, res) => {
            if (error || !res) {
              reject(error ?? new Error('Cloudinary upload failed'));
              return;
            }
            resolve({secure_url: res.secure_url, public_id: res.public_id});
          }
        );
        stream.end(file.buffer);
      }
    );
    return {url: result.secure_url, publicId: result.public_id};
  }

  // Local disk fallback for development when Cloudinary credentials are not set
  await fs.mkdir(UPLOADS_DIR, {recursive: true});
  const ext =
    file.mimetype === 'image/png'
      ? '.png'
      : file.mimetype === 'image/webp'
        ? '.webp'
        : '.jpg';
  const filename = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  await fs.writeFile(fullPath, file.buffer);
  return {url: `/uploads/${filename}`};
}
