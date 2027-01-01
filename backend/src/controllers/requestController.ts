import type {Request, Response} from 'express';
import {z} from 'zod';
import {Conversation} from '../models/Conversation.js';
import {Message} from '../models/Message.js';
import {Notification} from '../models/Notification.js';
import {BuyerRequest, type IRequest} from '../models/Request.js';
import type {IUser} from '../models/User.js';
import {emitToUser} from '../realtime/socket.js';
import {AppError} from '../utils/errors.js';
import {serializePublicProfile} from './authController.js';

const requestSchema = z.object({
  title: z.string().trim().min(4).max(140),
  description: z.string().trim().min(8).max(1200),
  categorySlug: z.string().trim().min(1),
  maxBudgetInr: z.coerce.number().min(0).max(500000),
  department: z.string().trim().max(80).optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  neededBy: z.string().optional(),
});

const updateRequestSchema = requestSchema.partial().extend({
  status: z.enum(['open', 'fulfilled', 'closed']).optional(),
});

function serializeRequest(item: IRequest, requester?: IUser | null) {
  return {
    id: String(item._id),
    collegeId: String(item.collegeId),
    requesterId: String(item.requesterId),
    title: item.title,
    description: item.description,
    categorySlug: item.categorySlug,
    maxBudgetInr: item.maxBudgetInr,
    department: item.department,
    semester: item.semester,
    neededBy: item.neededBy?.toISOString(),
    status: item.status,
    responsesCount: item.responsesCount,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    ...(requester ? {requester: serializePublicProfile(requester)} : {}),
  };
}

export async function listRequests(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(36, Math.max(1, Number(req.query.limit) || 15));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    status: req.query.status === 'all' ? {$in: ['open', 'fulfilled']} : 'open',
  };

  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      {title: {$regex: escaped, $options: 'i'}},
      {description: {$regex: escaped, $options: 'i'}},
    ];
  }
  if (
    typeof req.query.category === 'string' &&
    req.query.category &&
    req.query.category !== 'all'
  ) {
    filter.categorySlug = req.query.category;
  }

  const [items, total] = await Promise.all([
    BuyerRequest.find(filter)
      .populate('requesterId', 'name department semester hostelOrArea ratingAvg ratingCount completedSalesCount createdAt')
      .sort({createdAt: -1})
      .skip(skip)
      .limit(limit),
    BuyerRequest.countDocuments(filter),
  ]);

  res.status(200).json({
    items: items.map((r) =>
      serializeRequest(r, r.requesterId as unknown as IUser)
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function getMyRequests(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const items = await BuyerRequest.find({requesterId: req.user._id}).sort({
    createdAt: -1,
  });
  res.status(200).json({
    items: items.map((r) => serializeRequest(r, req.user)),
  });
}

export async function createRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid request', 400);
  }

  const data = parsed.data;
  const created = await BuyerRequest.create({
    collegeId: req.user.collegeId,
    requesterId: req.user._id,
    title: data.title,
    description: data.description,
    categorySlug: data.categorySlug,
    maxBudgetInr: Math.round(data.maxBudgetInr),
    department: data.department || undefined,
    semester: data.semester || undefined,
    neededBy: data.neededBy ? new Date(data.neededBy) : undefined,
    status: 'open',
  });

  res.status(201).json({request: serializeRequest(created, req.user)});
}

export async function updateRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const existing = await BuyerRequest.findById(req.params.id);
  if (!existing) throw new AppError('Request not found', 404);
  if (String(existing.requesterId) !== String(req.user._id)) {
    throw new AppError('You can only edit your own requests.', 403);
  }

  const parsed = updateRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid update', 400);
  }

  Object.assign(existing, {
    ...parsed.data,
    ...(parsed.data.neededBy ? {neededBy: new Date(parsed.data.neededBy)} : {}),
  });
  await existing.save();

  res.status(200).json({request: serializeRequest(existing, req.user)});
}

export async function deleteRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const existing = await BuyerRequest.findById(req.params.id);
  if (!existing) throw new AppError('Request not found', 404);
  if (String(existing.requesterId) !== String(req.user._id)) {
    throw new AppError('You can only delete your own requests.', 403);
  }
  await existing.deleteOne();
  res.status(200).json({ok: true});
}

export async function respondToRequest(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const target = await BuyerRequest.findById(req.params.id);
  if (!target || target.status !== 'open') {
    throw new AppError('Open request not found.', 404);
  }
  if (String(target.requesterId) === String(req.user._id)) {
    throw new AppError('You cannot respond to your own request.', 400);
  }

  const messageText = String(req.body?.message || '').trim();
  if (messageText.length < 3) {
    throw new AppError('Please include a short response message.', 400);
  }

  let conv = await Conversation.findOne({
    requestId: target._id,
    participantIds: {$all: [req.user._id, target.requesterId]},
  });

  if (!conv) {
    conv = await Conversation.create({
      collegeId: req.user.collegeId,
      requestId: target._id,
      participantIds: [req.user._id, target.requesterId],
      lastMessageAt: new Date(),
      lastMessagePreview: messageText.slice(0, 120),
      unreadCounts: {
        [String(req.user._id)]: 0,
        [String(target.requesterId)]: 1,
      },
    });
    target.responsesCount += 1;
    await target.save();
  } else {
    conv.lastMessageAt = new Date();
    conv.lastMessagePreview = messageText.slice(0, 120);
    const prevUnread = conv.unreadCounts.get(String(target.requesterId)) ?? 0;
    conv.unreadCounts.set(String(target.requesterId), prevUnread + 1);
    await conv.save();
  }

  const msg = await Message.create({
    conversationId: conv._id,
    senderId: req.user._id,
    text: messageText,
    readBy: [req.user._id],
  });

  const notif = await Notification.create({
    userId: target.requesterId,
    type: 'request_response',
    title: `Someone responded to "${target.title}"`,
    body: `${req.user.name}: ${messageText.slice(0, 90)}`,
    link: `/dashboard/messages/${String(conv._id)}`,
  });

  emitToUser(String(target.requesterId), 'message:new', {
    conversationId: String(conv._id),
    message: msg,
  });
  emitToUser(String(target.requesterId), 'notification:new', notif);

  res.status(201).json({conversationId: String(conv._id)});
}
