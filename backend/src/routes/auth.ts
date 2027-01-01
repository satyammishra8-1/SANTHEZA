import {Router} from 'express';
import {
  changePassword,
  getMe,
  getPublicUserProfile,
  login,
  logout,
  register,
  updateProfile,
} from '../controllers/authController.js';
import {optionalAuth, requireAuth} from '../middleware/auth.js';
import {authLimiter} from '../middleware/rateLimit.js';
import {asyncHandler} from '../utils/errors.js';

export const authRouter = Router();

authRouter.post('/register', authLimiter, asyncHandler(register));
authRouter.post('/login', authLimiter, asyncHandler(login));
authRouter.post('/logout', asyncHandler(logout));
authRouter.get('/me', optionalAuth, asyncHandler(getMe));
authRouter.patch('/profile', requireAuth, asyncHandler(updateProfile));
authRouter.post('/change-password', requireAuth, asyncHandler(changePassword));
authRouter.get('/users/:id/public', asyncHandler(getPublicUserProfile));
