import type {Request, Response} from 'express';
import {z} from 'zod';
import {Listing} from '../models/Listing.js';
import {Notification} from '../models/Notification.js';
import {Offer, type IOffer} from '../models/Offer.js';
import {Review} from '../models/Review.js';
import {Transaction, type ITransaction} from '../models/Transaction.js';
import {User, type IUser} from '../models/User.js';
import {emitToUser} from '../realtime/socket.js';
import {AppError} from '../utils/errors.js';

const createOfferSchema = z.object({
  listingId: z.string().min(1),
  amountInr: z.coerce.number().min(0).max(500000),
  message: z.string().trim().max(500).optional(),
  pickupPoint: z.string().trim().max(120).optional(),
  proposedTime: z.string().trim().max(100).optional(),
});

const respondOfferSchema = z.object({
  action: z.enum(['accept', 'decline', 'counter']),
  counterAmountInr: z.coerce.number().min(0).max(500000).optional(),
  counterMessage: z.string().trim().max(500).optional(),
});

const reviewSchema = z.object({
  transactionId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  tags: z.array(z.string().trim().max(40)).max(5).optional(),
  comment: z.string().trim().max(500).optional(),
});

async function createAndEmitNotification(payload: {
  userId: unknown;
  type:
    | 'offer_received'
    | 'offer_accepted'
    | 'offer_declined'
    | 'offer_countered'
    | 'reservation_update'
    | 'transaction_completed';
  title: string;
  body: string;
  link: string;
}) {
  const notif = await Notification.create(payload);
  emitToUser(String(payload.userId), 'notification:new', {
    id: String(notif._id),
    type: notif.type,
    title: notif.title,
    body: notif.body,
    link: notif.link,
    read: notif.read,
    createdAt: notif.createdAt.toISOString(),
  });
}

async function acceptOfferAndReserve(
  offer: IOffer,
  listingTitle: string,
  defaultPickup: string,
  agreedAmountInr: number
): Promise<ITransaction> {
  const reservedUntil = new Date(Date.now() + 48 * 60 * 60 * 1000);

  await Listing.updateOne(
    {_id: offer.listingId},
    {
      $set: {
        status: 'reserved',
        reservedForBuyerId: offer.buyerId,
        reservedUntil,
      },
    }
  );

  // Decline competing pending/countered offers on this listing
  await Offer.updateMany(
    {
      listingId: offer.listingId,
      _id: {$ne: offer._id},
      status: {$in: ['pending', 'countered']},
    },
    {$set: {status: 'declined'}}
  );

  const txn = await Transaction.create({
    collegeId: offer.collegeId,
    listingId: offer.listingId,
    offerId: offer._id,
    buyerId: offer.buyerId,
    sellerId: offer.sellerId,
    agreedAmountInr,
    pickupPoint: offer.pickupPoint || defaultPickup,
    scheduledAt: offer.proposedTime || 'Coordinate in chat',
    status: 'handover_planned',
  });

  await createAndEmitNotification({
    userId: offer.buyerId,
    type: 'offer_accepted',
    title: 'Offer accepted — item reserved for you!',
    body: `"${listingTitle}" is reserved at ₹${agreedAmountInr}. Meet on campus to inspect & complete handover.`,
    link: '/dashboard/payments',
  });

  return txn;
}

export async function createOffer(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const parsed = createOfferSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid offer', 400);
  }

  const data = parsed.data;
  const listing = await Listing.findById(data.listingId);
  if (!listing || listing.status !== 'active') {
    throw new AppError('This listing is not currently accepting offers.', 400);
  }
  if (String(listing.sellerId) === String(req.user._id)) {
    throw new AppError('You cannot make an offer on your own listing.', 400);
  }

  const existingActive = await Offer.findOne({
    listingId: listing._id,
    buyerId: req.user._id,
    status: {$in: ['pending', 'countered']},
  });
  if (existingActive) {
    throw new AppError(
      'You already have an active offer on this listing. Withdraw it first to send a new one.',
      400
    );
  }

  const offer = await Offer.create({
    collegeId: req.user.collegeId,
    listingId: listing._id,
    buyerId: req.user._id,
    sellerId: listing.sellerId,
    amountInr: listing.isFree ? 0 : Math.round(data.amountInr),
    message: data.message,
    pickupPoint: data.pickupPoint || listing.pickupPoint,
    proposedTime: data.proposedTime,
    status: 'pending',
  });

  await createAndEmitNotification({
    userId: listing.sellerId,
    type: 'offer_received',
    title: `New offer of ₹${offer.amountInr}`,
    body: `${req.user.name} offered ₹${offer.amountInr} for "${listing.title}".`,
    link: '/dashboard/payments',
  });

  res.status(201).json({offer});
}

export async function getMyOffers(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const offers = await Offer.find({
    $or: [{buyerId: req.user._id}, {sellerId: req.user._id}],
  })
    .populate('listingId', 'title priceInr isFree status pickupPoint images')
    .populate('buyerId', 'name department ratingAvg')
    .populate('sellerId', 'name department ratingAvg')
    .sort({createdAt: -1});

  res.status(200).json({
    offers: offers.map((o) => {
      const listing = o.listingId as unknown as {
        _id: unknown;
        title: string;
        priceInr: number;
        isFree: boolean;
        status: string;
        pickupPoint: string;
        images?: Array<{url: string}>;
      } | null;
      const buyer = o.buyerId as unknown as IUser & {_id: unknown};
      const seller = o.sellerId as unknown as IUser & {_id: unknown};
      return {
        id: String(o._id),
        amountInr: o.amountInr,
        message: o.message,
        pickupPoint: o.pickupPoint,
        proposedTime: o.proposedTime,
        status: o.status,
        counterAmountInr: o.counterAmountInr,
        counterMessage: o.counterMessage,
        expiresAt: o.expiresAt.toISOString(),
        createdAt: o.createdAt.toISOString(),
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
        buyer: buyer ? {id: String(buyer._id), name: buyer.name} : null,
        seller: seller ? {id: String(seller._id), name: seller.name} : null,
      };
    }),
  });
}

export async function respondToOffer(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const offer = await Offer.findById(req.params.id);
  if (!offer) throw new AppError('Offer not found', 404);
  if (String(offer.sellerId) !== String(req.user._id)) {
    throw new AppError('Only the seller can respond to this offer.', 403);
  }
  if (offer.status !== 'pending') {
    throw new AppError('This offer is no longer pending.', 400);
  }

  const parsed = respondOfferSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid response', 400);
  }

  const listing = await Listing.findById(offer.listingId);
  if (!listing) throw new AppError('Listing not found', 404);

  const {action, counterAmountInr, counterMessage} = parsed.data;

  if (action === 'decline') {
    offer.status = 'declined';
    await offer.save();
    await createAndEmitNotification({
      userId: offer.buyerId,
      type: 'offer_declined',
      title: 'Offer declined',
      body: `Your offer of ₹${offer.amountInr} for "${listing.title}" was declined.`,
      link: `/product/${String(listing._id)}`,
    });
    res.status(200).json({offer});
    return;
  }

  if (action === 'counter') {
    if (counterAmountInr === undefined) {
      throw new AppError('Counteroffer amount is required.', 400);
    }
    offer.status = 'countered';
    offer.counterAmountInr = Math.round(counterAmountInr);
    offer.counterMessage = counterMessage;
    await offer.save();
    await createAndEmitNotification({
      userId: offer.buyerId,
      type: 'offer_countered',
      title: `Counteroffer: ₹${offer.counterAmountInr}`,
      body: `Seller countered ₹${offer.counterAmountInr} for "${listing.title}".`,
      link: '/dashboard/payments',
    });
    res.status(200).json({offer});
    return;
  }

  if (listing.status !== 'active') {
    throw new AppError('Listing is no longer active.', 400);
  }
  offer.status = 'accepted';
  await offer.save();
  const transaction = await acceptOfferAndReserve(
    offer,
    listing.title,
    listing.pickupPoint,
    offer.amountInr
  );
  res.status(200).json({offer, transaction});
}

export async function acceptCounterOffer(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const offer = await Offer.findById(req.params.id);
  if (!offer) throw new AppError('Offer not found', 404);
  if (String(offer.buyerId) !== String(req.user._id)) {
    throw new AppError('Only the buyer can accept this counteroffer.', 403);
  }
  if (offer.status !== 'countered' || offer.counterAmountInr === undefined) {
    throw new AppError('No active counteroffer to accept.', 400);
  }

  const listing = await Listing.findById(offer.listingId);
  if (!listing || listing.status !== 'active') {
    throw new AppError('Listing is no longer available.', 400);
  }

  offer.status = 'accepted';
  offer.amountInr = offer.counterAmountInr;
  await offer.save();

  const transaction = await acceptOfferAndReserve(
    offer,
    listing.title,
    listing.pickupPoint,
    offer.counterAmountInr
  );

  await createAndEmitNotification({
    userId: offer.sellerId,
    type: 'reservation_update',
    title: 'Counteroffer accepted!',
    body: `${req.user.name} accepted ₹${offer.counterAmountInr} for "${listing.title}".`,
    link: '/dashboard/payments',
  });

  res.status(200).json({offer, transaction});
}

export async function withdrawOffer(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const offer = await Offer.findById(req.params.id);
  if (!offer) throw new AppError('Offer not found', 404);
  if (String(offer.buyerId) !== String(req.user._id)) {
    throw new AppError('Only the buyer can withdraw this offer.', 403);
  }
  if (!['pending', 'countered'].includes(offer.status)) {
    throw new AppError('Only pending or countered offers can be withdrawn.', 400);
  }
  offer.status = 'withdrawn';
  await offer.save();
  res.status(200).json({offer});
}

export async function getMyTransactions(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const [txns, myReviews] = await Promise.all([
    Transaction.find({
      $or: [{buyerId: req.user._id}, {sellerId: req.user._id}],
    })
      .populate('listingId', 'title priceInr isFree status pickupPoint images')
      .populate('buyerId', 'name department')
      .populate('sellerId', 'name department')
      .sort({updatedAt: -1}),
    Review.find({reviewerId: req.user._id}).select('transactionId'),
  ]);

  const reviewedTxnIds = new Set(myReviews.map((r) => String(r.transactionId)));

  res.status(200).json({
    transactions: txns.map((t) => {
      const listing = t.listingId as unknown as {
        _id: unknown;
        title: string;
        images?: Array<{url: string}>;
      } | null;
      const buyer = t.buyerId as unknown as IUser & {_id: unknown};
      const seller = t.sellerId as unknown as IUser & {_id: unknown};
      return {
        id: String(t._id),
        agreedAmountInr: t.agreedAmountInr,
        pickupPoint: t.pickupPoint,
        scheduledAt: t.scheduledAt,
        status: t.status,
        buyerConfirmed: t.buyerConfirmed,
        sellerConfirmed: t.sellerConfirmed,
        completedAt: t.completedAt?.toISOString(),
        createdAt: t.createdAt.toISOString(),
        hasReviewed: reviewedTxnIds.has(String(t._id)),
        listing: listing
          ? {
              id: String(listing._id),
              title: listing.title,
              imageUrl: listing.images?.[0]?.url,
            }
          : null,
        buyer: buyer ? {id: String(buyer._id), name: buyer.name} : null,
        seller: seller ? {id: String(seller._id), name: seller.name} : null,
      };
    }),
  });
}

export async function confirmTransactionCompletion(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const txn = await Transaction.findById(req.params.id);
  if (!txn) throw new AppError('Transaction not found.', 404);

  const myId = String(req.user._id);
  const isBuyer = String(txn.buyerId) === myId;
  const isSeller = String(txn.sellerId) === myId;
  if (!isBuyer && !isSeller) {
    throw new AppError('You are not part of this transaction.', 403);
  }
  if (txn.status !== 'handover_planned') {
    throw new AppError('Transaction is already finalized.', 400);
  }

  if (isBuyer) txn.buyerConfirmed = true;
  if (isSeller) txn.sellerConfirmed = true;

  if (txn.buyerConfirmed && txn.sellerConfirmed) {
    txn.status = 'completed';
    txn.completedAt = new Date();

    await Promise.all([
      Listing.updateOne({_id: txn.listingId}, {$set: {status: 'sold'}}),
      User.updateOne(
        {_id: txn.sellerId},
        {$inc: {completedSalesCount: 1}}
      ),
      createAndEmitNotification({
        userId: txn.buyerId,
        type: 'transaction_completed',
        title: 'Handover completed!',
        body: 'Both sides confirmed the campus handover. You can now leave a review.',
        link: '/dashboard/payments',
      }),
      createAndEmitNotification({
        userId: txn.sellerId,
        type: 'transaction_completed',
        title: 'Handover completed!',
        body: 'Both sides confirmed the campus handover. You can now leave a review.',
        link: '/dashboard/payments',
      }),
    ]);
  } else {
    const otherId = isBuyer ? txn.sellerId : txn.buyerId;
    await createAndEmitNotification({
      userId: otherId,
      type: 'reservation_update',
      title: 'Handover confirmation waiting',
      body: `${req.user.name} confirmed the handover. Please confirm on your end to complete.`,
      link: '/dashboard/payments',
    });
  }

  await txn.save();
  res.status(200).json({transaction: txn});
}

export async function cancelTransaction(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const txn = await Transaction.findById(req.params.id);
  if (!txn) throw new AppError('Transaction not found.', 404);

  const myId = String(req.user._id);
  if (String(txn.buyerId) !== myId && String(txn.sellerId) !== myId) {
    throw new AppError('Forbidden', 403);
  }
  if (txn.status !== 'handover_planned') {
    throw new AppError('Only active planned handovers can be cancelled.', 400);
  }

  txn.status = 'cancelled';
  await txn.save();

  await Listing.updateOne(
    {_id: txn.listingId, status: 'reserved'},
    {
      $set: {status: 'active'},
      $unset: {reservedForBuyerId: '', reservedUntil: ''},
    }
  );

  res.status(200).json({transaction: txn});
}

export async function submitReview(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid review', 400);
  }

  const {transactionId, rating, tags, comment} = parsed.data;
  const txn = await Transaction.findById(transactionId);
  if (!txn || txn.status !== 'completed') {
    throw new AppError(
      'Reviews can only be submitted after both parties confirm handover completion.',
      400
    );
  }

  const myId = String(req.user._id);
  const isBuyer = String(txn.buyerId) === myId;
  const isSeller = String(txn.sellerId) === myId;
  if (!isBuyer && !isSeller) {
    throw new AppError('You are not a participant in this transaction.', 403);
  }

  const existing = await Review.findOne({
    transactionId: txn._id,
    reviewerId: req.user._id,
  });
  if (existing) {
    throw new AppError('You have already reviewed this transaction.', 409);
  }

  const revieweeId = isBuyer ? txn.sellerId : txn.buyerId;
  const role = isBuyer ? 'buyer_to_seller' : 'seller_to_buyer';

  const review = await Review.create({
    transactionId: txn._id,
    listingId: txn.listingId,
    reviewerId: req.user._id,
    revieweeId,
    role,
    rating,
    tags: tags ?? [],
    comment,
  });

  const stats = await Review.aggregate([
    {$match: {revieweeId}},
    {
      $group: {
        _id: '$revieweeId',
        avg: {$avg: '$rating'},
        count: {$sum: 1},
      },
    },
  ]);

  if (stats[0]) {
    await User.updateOne(
      {_id: revieweeId},
      {
        $set: {
          ratingAvg: Number(stats[0].avg.toFixed(2)),
          ratingCount: stats[0].count,
        },
      }
    );
  }

  res.status(201).json({review});
}
