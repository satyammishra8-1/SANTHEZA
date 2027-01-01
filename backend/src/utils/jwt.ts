import type {Response} from 'express';
import jwt from 'jsonwebtoken';
import {env} from '../config/env.js';

export interface AuthTokenPayload {
  userId: string;
  role: 'student' | 'admin';
  collegeId: string;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.sessionSecret, {expiresIn: '7d'});
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.sessionSecret) as AuthTokenPayload;
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: SEVEN_DAYS_MS,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  });
}
