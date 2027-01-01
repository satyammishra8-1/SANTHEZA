import type {Request, Response} from 'express';
import {Notification} from '../models/Notification.js';
import {AppError} from '../utils/errors.js';

export async function getNotifications(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const items = await Notification.find({userId: req.user._id})
    .sort({createdAt: -1})
    .limit(50);

  const unreadCount = items.filter((n) => !n.read).length;

  res.status(200).json({
    unreadCount,
    items: items.map((n) => ({
      id: String(n._id),
      type: n.type,
      title: n.title,
      body: n.body,
      link: n.link,
      read: n.read,
      createdAt: n.createdAt.toISOString(),
    })),
  });
}

export async function markNotificationRead(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  await Notification.updateOne(
    {_id: req.params.id, userId: req.user._id},
    {$set: {read: true}}
  );
  res.status(200).json({ok: true});
}

export async function markAllNotificationsRead(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  await Notification.updateMany(
    {userId: req.user._id, read: false},
    {$set: {read: true}}
  );
  res.status(200).json({ok: true});
}
