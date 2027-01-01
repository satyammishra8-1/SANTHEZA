import {Router} from 'express';
import {
  acceptCounterOffer,
  cancelTransaction,
  confirmTransactionCompletion,
  createOffer,
  getMyOffers,
  getMyTransactions,
  respondToOffer,
  submitReview,
  withdrawOffer,
} from '../controllers/offerTransactionController.js';
import {requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const offersRouter = Router();

offersRouter.use(requireAuth);
offersRouter.post('/offers', asyncHandler(createOffer));
offersRouter.get('/offers/mine', asyncHandler(getMyOffers));
offersRouter.post('/offers/:id/respond', asyncHandler(respondToOffer));
offersRouter.post('/offers/:id/accept-counter', asyncHandler(acceptCounterOffer));
offersRouter.post('/offers/:id/withdraw', asyncHandler(withdrawOffer));

offersRouter.get('/transactions/mine', asyncHandler(getMyTransactions));
offersRouter.post(
  '/transactions/:id/confirm',
  asyncHandler(confirmTransactionCompletion)
);
offersRouter.post('/transactions/:id/cancel', asyncHandler(cancelTransaction));

offersRouter.post('/reviews', asyncHandler(submitReview));
