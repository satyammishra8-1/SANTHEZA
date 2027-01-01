import type {NextFunction, Request, Response} from 'express';
import {env} from '../config/env.js';
import {User, type IUser} from '../models/User.js';
import {AppError} from '../utils/errors.js';
import {verifyAuthToken} from '../utils/jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[env.cookieName] as string | undefined;
    if (!token) {
      next();
      return;
    }
    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.userId);
    if (user && user.accountStatus === 'active') {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired token on optional auth routes
  }
  next();
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[env.cookieName] as string | undefined;
    if (!token) {
      next(new AppError('Authentication required. Please sign in.', 401));
      return;
    }
    const payload = verifyAuthToken(token);
    const user = await User.findById(payload.userId);
    if (!user) {
      next(new AppError('Account not found. Please sign in again.', 401));
      return;
    }
    if (user.accountStatus === 'suspended') {
      next(
        new AppError(
          'Your account has been suspended by campus moderation.',
          403
        )
      );
      return;
    }
    req.user = user;
    next();
  } catch {
    next(new AppError('Invalid or expired session. Please sign in again.', 401));
  }
}

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError('Authentication required.', 401));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new AppError('Administrator access required.', 403));
    return;
  }
  next();
}
