import type {Request, Response} from 'express';
import {Listing} from '../models/Listing.js';
import type {IUser} from '../models/User.js';
import {Wishlist} from '../models/Wishlist.js';
import {AppError} from '../utils/errors.js';
import {serializeListing} from './listingController.js';

export async function getWishlist(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const entries = await Wishlist.find({userId: req.user._id})
    .populate({
      path: 'listingId',
      populate: {
        path: 'sellerId',
        select:
          'name department semester hostelOrArea ratingAvg ratingCount completedSalesCount createdAt',
      },
    })
    .sort({createdAt: -1});

  const items = entries
    .map((e) => e.listingId as unknown as Parameters<typeof serializeListing>[0] | null)
    .filter((l): l is NonNullable<typeof l> => Boolean(l && l.status !== 'removed'))
    .map((l) => serializeListing(l, l.sellerId as unknown as IUser));

  res.status(200).json({
    ids: items.map((i) => i.id),
    items,
  });
}

export async function toggleWishlist(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const listingId = String(req.body?.listingId || '');
  if (!listingId) throw new AppError('listingId is required', 400);

  const listing = await Listing.findById(listingId);
  if (!listing) throw new AppError('Listing not found', 404);

  const existing = await Wishlist.findOne({
    userId: req.user._id,
    listingId: listing._id,
  });

  let added = false;
  if (existing) {
    await existing.deleteOne();
  } else {
    await Wishlist.create({userId: req.user._id, listingId: listing._id});
    added = true;
  }

  const all = await Wishlist.find({userId: req.user._id}).select('listingId');
  res.status(200).json({
    added,
    ids: all.map((x) => String(x.listingId)),
  });
}
