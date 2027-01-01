import {Router} from 'express';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notificationController.js';
import {requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);
notificationsRouter.get('/', asyncHandler(getNotifications));
notificationsRouter.post('/read-all', asyncHandler(markAllNotificationsRead));
notificationsRouter.post('/:id/read', asyncHandler(markNotificationRead));
