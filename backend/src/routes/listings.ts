import {Router} from 'express';
import {MAX_LISTING_IMAGES, uploadImagesMiddleware} from '../config/upload.js';
import {
  createListing,
  deleteListing,
  getCategories,
  getListingById,
  getMyListings,
  listListings,
  updateListing,
} from '../controllers/listingController.js';
import {optionalAuth, requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const listingsRouter = Router();

listingsRouter.get('/categories', asyncHandler(getCategories));
listingsRouter.get('/listings', asyncHandler(listListings));
listingsRouter.get('/listings/mine', requireAuth, asyncHandler(getMyListings));
listingsRouter.get('/listings/:id', optionalAuth, asyncHandler(getListingById));
listingsRouter.post(
  '/listings',
  requireAuth,
  uploadImagesMiddleware.array('images', MAX_LISTING_IMAGES),
  asyncHandler(createListing)
);
listingsRouter.patch(
  '/listings/:id',
  requireAuth,
  uploadImagesMiddleware.array('images', MAX_LISTING_IMAGES),
  asyncHandler(updateListing)
);
listingsRouter.delete('/listings/:id', requireAuth, asyncHandler(deleteListing));
