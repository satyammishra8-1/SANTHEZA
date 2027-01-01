import {Router} from 'express';
import {
  createRequest,
  deleteRequest,
  getMyRequests,
  listRequests,
  respondToRequest,
  updateRequest,
} from '../controllers/requestController.js';
import {requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const requestsRouter = Router();

requestsRouter.get('/', asyncHandler(listRequests));
requestsRouter.get('/mine', requireAuth, asyncHandler(getMyRequests));
requestsRouter.post('/', requireAuth, asyncHandler(createRequest));
requestsRouter.patch('/:id', requireAuth, asyncHandler(updateRequest));
requestsRouter.delete('/:id', requireAuth, asyncHandler(deleteRequest));
requestsRouter.post('/:id/respond', requireAuth, asyncHandler(respondToRequest));
