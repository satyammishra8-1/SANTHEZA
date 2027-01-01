import {Router} from 'express';
import {
  getConversations,
  getMessages,
  markConversationRead,
  sendMessage,
  startOrGetConversation,
  toggleBlockUser,
} from '../controllers/messagingController.js';
import {requireAuth} from '../middleware/auth.js';
import {asyncHandler} from '../utils/errors.js';

export const messagesRouter = Router();

messagesRouter.use(requireAuth);
messagesRouter.get('/conversations', asyncHandler(getConversations));
messagesRouter.post('/conversations', asyncHandler(startOrGetConversation));
messagesRouter.get('/conversations/:id/messages', asyncHandler(getMessages));
messagesRouter.post('/conversations/:id/messages', asyncHandler(sendMessage));
messagesRouter.post('/conversations/:id/read', asyncHandler(markConversationRead));
messagesRouter.post('/block/:userId', asyncHandler(toggleBlockUser));
