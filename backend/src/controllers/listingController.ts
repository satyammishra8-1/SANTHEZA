import type {Request, Response} from 'express';
import {z} from 'zod';
import {
  MAX_LISTING_IMAGES,
  deleteImageKitFile,
  uploadImageBuffer,
  type UploadedImageResult,
} from '../config/upload.js';
import {Category} from '../models/Category.js';
import {Listing, type IListing} from '../models/Listing.js';
import {type IUser} from '../models/User.js';
import {AppError} from '../utils/errors.js';
import {serializePublicProfile} from './authController.js';

async function cleanupUnreferencedImageKitFiles(
  fileIds: Array<string | undefined>,
  excludeListingId?: string
): Promise<void> {
  const uniqueIds = Array.from(
    new Set(fileIds.filter((id): id is string => Boolean(id)))
  );
  for (const fileId of uniqueIds) {
    const stillUsed = await Listing.exists({
      ...(excludeListingId ? {_id: {$ne: excludeListingId}} : {}),
      'images.fileId': fileId,
    });
    if (!stillUsed) {
      await deleteImageKitFile(fileId);
    }
  }
}

const createListingSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000),
  categorySlug: z.string().trim().min(1),
  priceInr: z.coerce.number().min(0).max(500000),
  isFree: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true'),
  originalPriceInr: z.coerce.number().min(0).max(500000).optional(),
  condition: z.enum(['Like New', 'Good', 'Fair', 'Heavily Used']),
  pickupPoint: z.string().trim().min(2).max(120),
  negotiable: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => (v === undefined ? true : v === true || v === 'true')),
  department: z.string().trim().max(80).optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
});

const updateListingSchema = createListingSchema.partial().extend({
  status: z.enum(['active', 'archived', 'sold']).optional(),
  renew: z.boolean().optional(),
  existingImages: z
    .union([
      z.string().transform((raw) => {
        try {
          return JSON.parse(raw) as Array<{url: string; fileId?: string; publicId?: string}>;
        } catch {
          return [];
        }
      }),
      z.array(
        z.object({
          url: z.string(),
          fileId: z.string().optional(),
          publicId: z.string().optional(),
        })
      ),
    ])
    .optional(),
});

export function serializeListing(
  item: IListing,
  seller?: IUser | null
) {
  return {
    id: String(item._id),
    collegeId: String(item.collegeId),
    sellerId: String(item.sellerId),
    title: item.title,
    description: item.description,
    categorySlug: item.categorySlug,
    priceInr: item.isFree ? 0 : item.priceInr,
    isFree: item.isFree || item.priceInr === 0,
    originalPriceInr: item.originalPriceInr,
    condition: item.condition,
    status: item.status,
    images: item.images,
    pickupPoint: item.pickupPoint,
    negotiable: item.negotiable,
    department: item.department,
    semester: item.semester,
    viewsCount: item.viewsCount,
    reservedForBuyerId: item.reservedForBuyerId
      ? String(item.reservedForBuyerId)
      : undefined,
    reservedUntil: item.reservedUntil?.toISOString(),
    expiresAt: item.expiresAt.toISOString(),
    removedReason: item.removedReason,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    ...(seller ? {seller: serializePublicProfile(seller)} : {}),
  };
}

export async function getCategories(_req: Request, res: Response): Promise<void> {
  const [categories, countsAgg] = await Promise.all([
    Category.find({active: true}).sort({sortOrder: 1, name: 1}),
    Listing.aggregate([
      {$match: {status: {$in: ['active', 'reserved']}}},
      {$group: {_id: '$categorySlug', count: {$sum: 1}}},
    ]),
  ]);

  const counts: Record<string, number> = {};
  for (const row of countsAgg) {
    counts[String(row._id)] = Number(row.count);
  }

  res.status(200).json({
    categories: categories.map((c) => ({
      id: String(c._id),
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      description: c.description,
      active: c.active,
      count: counts[c.slug] ?? 0,
    })),
  });
}

export async function listListings(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 18));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    status: {$in: ['active', 'reserved']},
    expiresAt: {$gt: new Date()},
  };

  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      {title: {$regex: escaped, $options: 'i'}},
      {description: {$regex: escaped, $options: 'i'}},
      {pickupPoint: {$regex: escaped, $options: 'i'}},
    ];
  }

  if (
    typeof req.query.category === 'string' &&
    req.query.category &&
    req.query.category !== 'all'
  ) {
    filter.categorySlug = req.query.category;
  }

  if (
    typeof req.query.condition === 'string' &&
    req.query.condition &&
    req.query.condition !== 'All'
  ) {
    filter.condition = req.query.condition;
  }

  if (
    typeof req.query.department === 'string' &&
    req.query.department &&
    req.query.department !== 'All'
  ) {
    filter.department = req.query.department;
  }

  if (req.query.semester && req.query.semester !== 'All') {
    const sem = Number(req.query.semester);
    if (Number.isInteger(sem) && sem >= 1 && sem <= 8) {
      filter.semester = sem;
    }
  }

  if (req.query.freeOnly === 'true') {
    filter.$and = [
      ...(Array.isArray(filter.$and) ? filter.$and : []),
      {$or: [{isFree: true}, {priceInr: 0}]},
    ];
  } else {
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);
    const priceFilter: Record<string, number> = {};
    if (Number.isFinite(minPrice) && minPrice >= 0) priceFilter.$gte = minPrice;
    if (Number.isFinite(maxPrice) && maxPrice > 0) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) {
      filter.priceInr = priceFilter;
    }
  }

  const sortParam = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
  const sort: Record<string, 1 | -1> =
    sortParam === 'price_asc'
      ? {priceInr: 1, createdAt: -1}
      : sortParam === 'price_desc'
        ? {priceInr: -1, createdAt: -1}
        : sortParam === 'popular'
          ? {viewsCount: -1, createdAt: -1}
          : {createdAt: -1};

  const [items, total] = await Promise.all([
    Listing.find(filter)
      .populate('sellerId', 'name department semester hostelOrArea ratingAvg ratingCount completedSalesCount createdAt')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Listing.countDocuments(filter),
  ]);

  res.status(200).json({
    items: items.map((item) =>
      serializeListing(item, item.sellerId as unknown as IUser)
    ),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function getMyListings(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const items = await Listing.find({sellerId: req.user._id}).sort({createdAt: -1});
  res.status(200).json({
    items: items.map((item) => serializeListing(item, req.user)),
  });
}

export async function getListingById(req: Request, res: Response): Promise<void> {
  const item = await Listing.findById(req.params.id).populate(
    'sellerId',
    'name department semester hostelOrArea bio ratingAvg ratingCount completedSalesCount createdAt accountStatus'
  );
  if (!item) {
    throw new AppError('Listing not found.', 404);
  }

  const seller = item.sellerId as unknown as IUser;
  if (seller?.accountStatus === 'suspended' && req.user?.role !== 'admin') {
    throw new AppError('Listing not found.', 404);
  }

  const isOwner = req.user && String(seller._id) === String(req.user._id);
  if (!isOwner && item.status !== 'removed') {
    item.viewsCount += 1;
    await item.save();
  }

  const related = await Listing.find({
    _id: {$ne: item._id},
    categorySlug: item.categorySlug,
    status: {$in: ['active', 'reserved']},
  })
    .populate('sellerId', 'name department semester hostelOrArea ratingAvg ratingCount completedSalesCount createdAt')
    .sort({createdAt: -1})
    .limit(3);

  res.status(200).json({
    listing: serializeListing(item, seller),
    related: related.map((r) =>
      serializeListing(r, r.sellerId as unknown as IUser)
    ),
  });
}

export async function createListing(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const parsed = createListingSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid listing data', 400);
  }

  const data = parsed.data;
  const isFree = Boolean(data.isFree) || data.priceInr === 0;

  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length > MAX_LISTING_IMAGES) {
    throw new AppError(`Maximum ${MAX_LISTING_IMAGES} images allowed.`, 400);
  }

  const uploadedImages: UploadedImageResult[] = [];
  for (const file of files) {
    uploadedImages.push(await uploadImageBuffer(file));
  }

  const listing = await Listing.create({
    collegeId: req.user.collegeId,
    sellerId: req.user._id,
    title: data.title,
    description: data.description,
    categorySlug: data.categorySlug,
    priceInr: isFree ? 0 : Math.round(data.priceInr),
    isFree,
    originalPriceInr:
      !isFree && data.originalPriceInr && data.originalPriceInr > data.priceInr
        ? Math.round(data.originalPriceInr)
        : undefined,
    condition: data.condition,
    pickupPoint: data.pickupPoint,
    negotiable: isFree ? false : data.negotiable,
    department: data.department || undefined,
    semester: data.semester || undefined,
    images: uploadedImages,
    status: 'active',
  });

  res.status(201).json({listing: serializeListing(listing, req.user)});
}

export async function updateListing(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found.', 404);

  if (String(listing.sellerId) !== String(req.user._id)) {
    throw new AppError('You do not have permission to modify this listing.', 403);
  }

  const parsed = updateListingSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid update data', 400);
  }

  const data = parsed.data;
  if (data.title !== undefined) listing.title = data.title;
  if (data.description !== undefined) listing.description = data.description;
  if (data.categorySlug !== undefined) listing.categorySlug = data.categorySlug;
  if (data.condition !== undefined) listing.condition = data.condition;
  if (data.pickupPoint !== undefined) listing.pickupPoint = data.pickupPoint;
  if (data.department !== undefined) listing.department = data.department || undefined;
  if (data.semester !== undefined) listing.semester = data.semester;
  if (data.negotiable !== undefined) listing.negotiable = data.negotiable;

  if (data.isFree !== undefined || data.priceInr !== undefined) {
    const isFree =
      data.isFree !== undefined
        ? data.isFree
        : (data.priceInr ?? listing.priceInr) === 0;
    listing.isFree = isFree;
    listing.priceInr = isFree
      ? 0
      : Math.round(data.priceInr ?? listing.priceInr);
  }

  if (data.status && listing.status !== 'removed') {
    listing.status = data.status;
  }

  if (data.renew) {
    listing.status = 'active';
    listing.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }

  const previousFileIds = listing.images.map((img) => img.fileId);

  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length > 0) {
    const newImages: UploadedImageResult[] = [];
    for (const file of files) {
      newImages.push(await uploadImageBuffer(file));
    }
    const kept = data.existingImages ?? listing.images;
    listing.images = [...kept, ...newImages].slice(0, MAX_LISTING_IMAGES);
  } else if (data.existingImages) {
    listing.images = data.existingImages;
  }

  await listing.save();

  const currentFileIdSet = new Set(
    listing.images.map((img) => img.fileId).filter(Boolean)
  );
  const removedFileIds = previousFileIds.filter(
    (fid) => fid && !currentFileIdSet.has(fid)
  );
  if (removedFileIds.length > 0) {
    await cleanupUnreferencedImageKitFiles(removedFileIds, String(listing._id));
  }

  res.status(200).json({listing: serializeListing(listing, req.user)});
}

export async function deleteListing(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found.', 404);

  if (String(listing.sellerId) !== String(req.user._id)) {
    throw new AppError('You do not have permission to delete this listing.', 403);
  }

  const fileIdsToClean = listing.images.map((img) => img.fileId);
  await listing.deleteOne();
  await cleanupUnreferencedImageKitFiles(fileIdsToClean);
  res.status(200).json({ok: true});
}
