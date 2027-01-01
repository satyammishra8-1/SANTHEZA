import type {Request, Response} from 'express';
import {Block} from '../models/Block.js';
import {Conversation} from '../models/Conversation.js';
import {Listing} from '../models/Listing.js';
import {Message} from '../models/Message.js';
import {Notification} from '../models/Notification.js';
import {User, type IUser} from '../models/User.js';
import {emitToUser} from '../realtime/socket.js';
import {AppError} from '../utils/errors.js';

export async function getConversations(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const [convs, blocks] = await Promise.all([
    Conversation.find({participantIds: req.user._id})
      .populate('listingId', 'title priceInr isFree status images pickupPoint')
      .populate('requestId', 'title maxBudgetInr status')
      .populate(
        'participantIds',
        'name department semester phone showPhoneInChat ratingAvg'
      )
      .sort({lastMessageAt: -1}),
    Block.find({blockerId: req.user._id}).select('blockedId'),
  ]);

  const blockedSet = new Set(blocks.map((b) => String(b.blockedId)));
  const myId = String(req.user._id);

  res.status(200).json({
    conversations: convs.map((c) => {
      const participants = c.participantIds as unknown as Array<
        IUser & {_id: unknown}
      >;
      const peer = participants.find((p) => String(p._id) !== myId);
      const listing = c.listingId as unknown as {
        _id: unknown;
        title: string;
        priceInr: number;
        isFree: boolean;
        status: string;
        pickupPoint: string;
        images?: Array<{url: string}>;
      } | null;
      const request = c.requestId as unknown as {
        _id: unknown;
        title: string;
        maxBudgetInr: number;
        status: string;
      } | null;

      return {
        id: String(c._id),
        listing: listing
          ? {
              id: String(listing._id),
              title: listing.title,
              priceInr: listing.priceInr,
              isFree: listing.isFree,
              status: listing.status,
              pickupPoint: listing.pickupPoint,
              imageUrl: listing.images?.[0]?.url,
            }
          : null,
        request: request
          ? {
              id: String(request._id),
              title: request.title,
              maxBudgetInr: request.maxBudgetInr,
              status: request.status,
            }
          : null,
        peer: peer
          ? {
              id: String(peer._id),
              name: peer.name,
              department: peer.department ?? 'GCEM Student',
              semester: peer.semester ?? null,
              ratingAvg: peer.ratingAvg ?? 0,
              phone: peer.showPhoneInChat ? peer.phone : undefined,
              isBlocked: blockedSet.has(String(peer._id)),
            }
          : null,
        lastMessageAt: c.lastMessageAt.toISOString(),
        lastMessagePreview: c.lastMessagePreview,
        unreadCount: c.unreadCounts.get(myId) ?? 0,
      };
    }),
  });
}

export async function startOrGetConversation(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const listingId = String(req.body?.listingId || '');
  if (!listingId) throw new AppError('listingId is required', 400);

  const listing = await Listing.findById(listingId);
  if (!listing || listing.status === 'removed') {
    throw new AppError('Listing not found.', 404);
  }
  if (String(listing.sellerId) === String(req.user._id)) {
    throw new AppError('You cannot start a conversation on your own listing.', 400);
  }

  const blocked = await Block.findOne({
    $or: [
      {blockerId: req.user._id, blockedId: listing.sellerId},
      {blockerId: listing.sellerId, blockedId: req.user._id},
    ],
  });
  if (blocked) {
    throw new AppError('Cannot message this user due to a block setting.', 403);
  }

  let conv = await Conversation.findOne({
    listingId: listing._id,
    participantIds: {$all: [req.user._id, listing.sellerId]},
  });

  if (!conv) {
    conv = await Conversation.create({
      collegeId: req.user.collegeId,
      listingId: listing._id,
      participantIds: [req.user._id, listing.sellerId],
      lastMessageAt: new Date(),
      lastMessagePreview: `Enquiry about "${listing.title}"`,
      unreadCounts: {
        [String(req.user._id)]: 0,
        [String(listing.sellerId)]: 0,
      },
    });
  }

  res.status(200).json({conversationId: String(conv._id)});
}

export async function getMessages(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const conv = await Conversation.findById(req.params.id);
  if (!conv) throw new AppError('Conversation not found.', 404);

  const myId = String(req.user._id);
  const isParticipant = conv.participantIds.some((id) => String(id) === myId);
  if (!isParticipant) {
    throw new AppError('You do not have access to this conversation.', 403);
  }

  const messages = await Message.find({conversationId: conv._id}).sort({
    createdAt: 1,
  });

  res.status(200).json({
    messages: messages.map((m) => ({
      id: String(m._id),
      conversationId: String(m.conversationId),
      senderId: String(m.senderId),
      text: m.text,
      readBy: m.readBy.map((id) => String(id)),
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function sendMessage(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const text = String(req.body?.text || '').trim();
  if (!text) throw new AppError('Message cannot be empty.', 400);
  if (text.length > 2000) throw new AppError('Message is too long.', 400);

  const conv = await Conversation.findById(req.params.id);
  if (!conv) throw new AppError('Conversation not found.', 404);

  const myId = String(req.user._id);
  const isParticipant = conv.participantIds.some((id) => String(id) === myId);
  if (!isParticipant) {
    throw new AppError('You do not have access to this conversation.', 403);
  }

  const peerId = conv.participantIds.find((id) => String(id) !== myId);
  if (peerId) {
    const blocked = await Block.findOne({
      $or: [
        {blockerId: req.user._id, blockedId: peerId},
        {blockerId: peerId, blockedId: req.user._id},
      ],
    });
    if (blocked) {
      throw new AppError('Messaging is disabled because one of you blocked the other.', 403);
    }
  }

  const msg = await Message.create({
    conversationId: conv._id,
    senderId: req.user._id,
    text,
    readBy: [req.user._id],
  });

  conv.lastMessageAt = new Date();
  conv.lastMessagePreview = text.slice(0, 120);
  conv.unreadCounts.set(myId, 0);
  if (peerId) {
    const peerKey = String(peerId);
    conv.unreadCounts.set(peerKey, (conv.unreadCounts.get(peerKey) ?? 0) + 1);
  }
  await conv.save();

  const serialized = {
    id: String(msg._id),
    conversationId: String(msg.conversationId),
    senderId: String(msg.senderId),
    text: msg.text,
    readBy: msg.readBy.map((id) => String(id)),
    createdAt: msg.createdAt.toISOString(),
  };

  if (peerId) {
    const peerKey = String(peerId);
    const notif = await Notification.create({
      userId: peerId,
      type: 'message',
      title: `New message from ${req.user.name}`,
      body: text.slice(0, 90),
      link: `/dashboard/messages/${String(conv._id)}`,
    });
    emitToUser(peerKey, 'message:new', {
      conversationId: String(conv._id),
      message: serialized,
    });
    emitToUser(peerKey, 'notification:new', {
      id: String(notif._id),
      type: notif.type,
      title: notif.title,
      body: notif.body,
      link: notif.link,
      read: notif.read,
      createdAt: notif.createdAt.toISOString(),
    });
  }

  res.status(201).json({message: serialized});
}

export async function markConversationRead(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const conv = await Conversation.findById(req.params.id);
  if (!conv) throw new AppError('Conversation not found.', 404);

  const myId = String(req.user._id);
  if (!conv.participantIds.some((id) => String(id) === myId)) {
    throw new AppError('Forbidden', 403);
  }

  conv.unreadCounts.set(myId, 0);
  await conv.save();
  await Message.updateMany(
    {conversationId: conv._id, readBy: {$ne: req.user._id}},
    {$addToSet: {readBy: req.user._id}}
  );

  res.status(200).json({ok: true});
}

export async function toggleBlockUser(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const targetUserId = String(req.params.userId || '');
  if (!targetUserId || targetUserId === String(req.user._id)) {
    throw new AppError('Invalid user to block.', 400);
  }
  const target = await User.findById(targetUserId);
  if (!target) throw new AppError('User not found.', 404);

  const existing = await Block.findOne({
    blockerId: req.user._id,
    blockedId: target._id,
  });

  if (existing) {
    await existing.deleteOne();
    res.status(200).json({blocked: false});
    return;
  }

  await Block.create({blockerId: req.user._id, blockedId: target._id});
  res.status(200).json({blocked: true});
}
