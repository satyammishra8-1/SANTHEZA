import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve backend/.env regardless of whether commands run from repo root or backend/.
const backendEnvPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(backendEnvPath)) {
  dotenv.config({path: backendEnvPath});
} else {
  dotenv.config();
}

type NodeEnv = 'development' | 'test' | 'production';

function parseNodeEnv(raw: string | undefined): NodeEnv {
  if (raw === 'production' || raw === 'test') return raw;
  return 'development';
}

function parsePort(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const nodeEnv = parseNodeEnv(process.env.NODE_ENV);
const rawSecret = process.env.SESSION_SECRET?.trim() || '';

if (nodeEnv === 'production' && rawSecret.length < 32) {
  throw new Error(
    'SESSION_SECRET must be set to at least 32 characters in production.'
  );
}

const sessionSecret =
  rawSecret.length >= 16
    ? rawSecret
    : 'santheza_dev_only_secret_change_in_production_env';

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: parsePort(process.env.PORT, 5000),
  mongodbUri:
    process.env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017/santheza',
  frontendUrl: process.env.FRONTEND_URL?.trim() || 'http://localhost:3000',
  sessionSecret,
  cookieName: process.env.COOKIE_NAME?.trim() || 'santheza_sid',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || nodeEnv === 'production',
  superAdmin: {
    name: process.env.SUPER_ADMIN_NAME?.trim() || '',
    email: process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() || '',
    password: process.env.SUPER_ADMIN_PASSWORD || '',
  },
  imagekit: {
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY?.trim() || '',
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY?.trim() || '',
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT?.trim() || '',
  },
} as const;
