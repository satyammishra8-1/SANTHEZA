import {Router} from 'express';
import {
  createAdminAnnouncement,
  createAdminCategory,
  deleteAdminAnnouncement,
  getActiveAnnouncements,
  getAdminAnnouncements,
  getAdminCategories,
  getAdminListings,
  getAdminOverview,
  getAdminReports,
  getAdminStudentHistory,
  getAdminStudents,
  getModerationLogs,
  moderateListing,
  resolveReport,
  setStudentAccountStatus,
  submitReport,
  updateAdminAnnouncement,
  updateAdminCategory,
} from '../controllers/moderationController.js';
import {requireAdmin, requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const moderationRouter = Router();

// Public & Student endpoints
moderationRouter.get('/announcements', asyncHandler(getActiveAnnouncements));
moderationRouter.post('/reports', requireAuth, asyncHandler(submitReport));

// Admin endpoints
moderationRouter.get('/admin/overview', requireAuth, requireAdmin, asyncHandler(getAdminOverview));
moderationRouter.get('/admin/students', requireAuth, requireAdmin, asyncHandler(getAdminStudents));
moderationRouter.get('/admin/students/:id/history', requireAuth, requireAdmin, asyncHandler(getAdminStudentHistory));
moderationRouter.patch('/admin/students/:id/status', requireAuth, requireAdmin, asyncHandler(setStudentAccountStatus));
moderationRouter.get('/admin/listings', requireAuth, requireAdmin, asyncHandler(getAdminListings));
moderationRouter.patch('/admin/listings/:id/moderate', requireAuth, requireAdmin, asyncHandler(moderateListing));
moderationRouter.get('/admin/reports', requireAuth, requireAdmin, asyncHandler(getAdminReports));
moderationRouter.post('/admin/reports/:id/resolve', requireAuth, requireAdmin, asyncHandler(resolveReport));
moderationRouter.get('/admin/categories', requireAuth, requireAdmin, asyncHandler(getAdminCategories));
moderationRouter.post('/admin/categories', requireAuth, requireAdmin, asyncHandler(createAdminCategory));
moderationRouter.patch('/admin/categories/:id', requireAuth, requireAdmin, asyncHandler(updateAdminCategory));
moderationRouter.get('/admin/announcements', requireAuth, requireAdmin, asyncHandler(getAdminAnnouncements));
moderationRouter.post('/admin/announcements', requireAuth, requireAdmin, asyncHandler(createAdminAnnouncement));
moderationRouter.patch('/admin/announcements/:id', requireAuth, requireAdmin, asyncHandler(updateAdminAnnouncement));
moderationRouter.delete('/admin/announcements/:id', requireAuth, requireAdmin, asyncHandler(deleteAdminAnnouncement));
moderationRouter.get('/admin/logs', requireAuth, requireAdmin, asyncHandler(getModerationLogs));
