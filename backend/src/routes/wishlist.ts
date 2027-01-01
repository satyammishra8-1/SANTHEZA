import {Router} from 'express';
import {getWishlist, toggleWishlist} from '../controllers/wishlistController.js';
import {requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const wishlistRouter = Router();

wishlistRouter.get('/', requireAuth, asyncHandler(getWishlist));
wishlistRouter.post('/toggle', requireAuth, asyncHandler(toggleWishlist));
