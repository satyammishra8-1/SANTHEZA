import bcrypt from 'bcryptjs';
import type {Request, Response} from 'express';
import {z} from 'zod';
import {getDefaultCollege} from '../config/bootstrap.js';
import {Listing} from '../models/Listing.js';
import {Review} from '../models/Review.js';
import {User, normalizeUsn, type IUser} from '../models/User.js';
import {AppError} from '../utils/errors.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from '../utils/jwt.js';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128),
  usn: z
    .string()
    .max(20)
    .optional()
    .transform((v) => normalizeUsn(v)),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  usn: z
    .string()
    .max(20)
    .optional()
    .transform((v) => (v === undefined ? undefined : normalizeUsn(v) ?? '')),
  department: z.string().trim().max(80).optional(),
  semester: z.number().int().min(1).max(8).optional(),
  hostelOrArea: z.string().trim().max(100).optional(),
  bio: z.string().trim().max(240).optional(),
  phone: z.string().trim().max(20).optional(),
  showPhoneInChat: z.boolean().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long')
    .max(128),
});

export function serializePrivateUser(user: IUser) {
  return {
    id: String(user._id),
    collegeId: String(user.collegeId),
    role: user.role,
    accountStatus: user.accountStatus,
    name: user.name,
    email: user.email,
    usn: user.usn ?? '',
    department: user.department ?? '',
    semester: user.semester ?? null,
    hostelOrArea: user.hostelOrArea ?? '',
    bio: user.bio ?? '',
    phone: user.phone ?? '',
    showPhoneInChat: user.showPhoneInChat,
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
    completedSalesCount: user.completedSalesCount,
    createdAt: user.createdAt.toISOString(),
  };
}

export function serializePublicProfile(user: IUser) {
  return {
    id: String(user._id),
    name: user.name,
    department: user.department ?? 'GCEM Student',
    semester: user.semester ?? null,
    hostelOrArea: user.hostelOrArea ?? 'GCEM Campus',
    bio: user.bio ?? '',
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
    completedSalesCount: user.completedSalesCount,
    memberSince: user.createdAt.toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    }),
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
  }

  const {name, email, password, usn} = parsed.data;
  const college = await getDefaultCollege();

  const existingEmail = await User.findOne({email});
  if (existingEmail) {
    throw new AppError('An account with this email already exists.', 409);
  }

  if (usn) {
    const existingUsn = await User.findOne({collegeId: college._id, usn});
    if (existingUsn) {
      throw new AppError('This USN is already registered.', 409);
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user: IUser;
  try {
    user = await User.create({
      collegeId: college._id,
      role: 'student',
      accountStatus: 'active',
      name,
      email,
      passwordHash,
      ...(usn ? {usn} : {}),
    });
  } catch (err: unknown) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as {code?: number}).code === 11000
    ) {
      const keyPattern = (err as {keyPattern?: Record<string, unknown>}).keyPattern;
      if (keyPattern?.usn) {
        throw new AppError(
          'This USN is already registered at your college.',
          409
        );
      }
      throw new AppError('An account with this email already exists.', 409);
    }
    throw err;
  }

  const token = signAuthToken({
    userId: String(user._id),
    role: user.role,
    collegeId: String(user.collegeId),
  });
  setAuthCookie(res, token);

  res.status(201).json({user: serializePrivateUser(user)});
}

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
  }

  const {email, password} = parsed.data;
  const user = await User.findOne({email}).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.accountStatus === 'suspended') {
    throw new AppError(
      'This account is currently suspended by campus moderation.',
      403
    );
  }

  const token = signAuthToken({
    userId: String(user._id),
    role: user.role,
    collegeId: String(user.collegeId),
  });
  setAuthCookie(res, token);

  res.status(200).json({user: serializePrivateUser(user)});
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookie(res);
  res.status(200).json({ok: true});
}

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(200).json({user: null});
    return;
  }
  res.status(200).json({user: serializePrivateUser(req.user)});
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
  }

  const updates = parsed.data;
  const {usn, ...restUpdates} = updates;

  if (usn && usn !== req.user.usn) {
    const conflict = await User.findOne({
      collegeId: req.user.collegeId,
      usn,
      _id: {$ne: req.user._id},
    });
    if (conflict) {
      throw new AppError(
        'This USN is already associated with another account.',
        409
      );
    }
  }

  Object.assign(req.user, restUpdates);
  if (usn === '') {
    req.user.usn = undefined;
  } else if (usn !== undefined) {
    req.user.usn = usn;
  }

  try {
    await req.user.save();
  } catch (err: unknown) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as {code?: number}).code === 11000
    ) {
      throw new AppError(
        'This USN is already associated with another account.',
        409
      );
    }
    throw err;
  }

  res.status(200).json({user: serializePrivateUser(req.user)});
}

export async function changePassword(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);

  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid input', 400);
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) throw new AppError('Account not found', 404);

  const valid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash
  );
  if (!valid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await user.save();

  res.status(200).json({ok: true});
}

export async function getPublicUserProfile(
  req: Request,
  res: Response
): Promise<void> {
  const user = await User.findById(req.params.id);
  if (!user || user.accountStatus === 'suspended') {
    throw new AppError('User profile not found.', 404);
  }

  const [listings, reviews] = await Promise.all([
    Listing.find({
      sellerId: user._id,
      status: {$in: ['active', 'reserved']},
    })
      .sort({createdAt: -1})
      .limit(24),
    Review.find({revieweeId: user._id})
      .populate('reviewerId', 'name')
      .sort({createdAt: -1})
      .limit(20),
  ]);

  res.status(200).json({
    seller: serializePublicProfile(user),
    listings,
    reviews: reviews.map((r) => ({
      id: String(r._id),
      rating: r.rating,
      tags: r.tags,
      comment: r.comment,
      role: r.role,
      reviewerName:
        (r.reviewerId as unknown as {name?: string})?.name ?? 'GCEM Student',
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
