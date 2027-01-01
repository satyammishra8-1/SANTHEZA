import type {Request, Response} from 'express';
import {z} from 'zod';
import {Announcement} from '../models/Announcement.js';
import {Category} from '../models/Category.js';
import {Listing} from '../models/Listing.js';
import {ModerationLog} from '../models/ModerationLog.js';
import {Report} from '../models/Report.js';
import {BuyerRequest} from '../models/Request.js';
import {Transaction} from '../models/Transaction.js';
import {User} from '../models/User.js';
import {AppError} from '../utils/errors.js';
import {serializePrivateUser} from './authController.js';
import {serializeListing} from './listingController.js';

const reportSchema = z.object({
  targetType: z.enum(['listing', 'user', 'request']),
  targetId: z.string().min(1),
  targetLabel: z.string().trim().min(1).max(160),
  reason: z.string().trim().min(2).max(120),
  details: z.string().trim().min(3).max(1000),
});

export async function getActiveAnnouncements(
  _req: Request,
  res: Response
): Promise<void> {
  const items = await Announcement.find({active: true})
    .sort({pinned: -1, createdAt: -1})
    .limit(6);
  res.status(200).json({
    announcements: items.map((a) => ({
      id: String(a._id),
      title: a.title,
      body: a.body,
      category: a.category,
      pinned: a.pinned,
      active: a.active,
      publishedBy: a.publishedBy,
      createdAt: a.createdAt.toISOString(),
    })),
  });
}

export async function submitReport(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message || 'Invalid report', 400);
  }

  const report = await Report.create({
    collegeId: req.user.collegeId,
    targetType: parsed.data.targetType,
    targetId: parsed.data.targetId,
    targetLabel: parsed.data.targetLabel,
    reporterId: req.user._id,
    reason: parsed.data.reason,
    details: parsed.data.details,
    status: 'pending',
  });

  res.status(201).json({report});
}

export async function getAdminOverview(
  _req: Request,
  res: Response
): Promise<void> {
  const [
    totalUsers,
    suspendedUsers,
    totalListings,
    activeListings,
    reservedListings,
    soldListings,
    removedListings,
    pendingReports,
    openRequests,
    completedTransactions,
    categories,
    logs,
  ] = await Promise.all([
    User.countDocuments({role: 'student'}),
    User.countDocuments({role: 'student', accountStatus: 'suspended'}),
    Listing.countDocuments(),
    Listing.countDocuments({status: 'active'}),
    Listing.countDocuments({status: 'reserved'}),
    Listing.countDocuments({status: 'sold'}),
    Listing.countDocuments({status: 'removed'}),
    Report.countDocuments({status: 'pending'}),
    BuyerRequest.countDocuments({status: 'open'}),
    Transaction.countDocuments({status: 'completed'}),
    Category.find().sort({sortOrder: 1}),
    ModerationLog.find().sort({createdAt: -1}).limit(8),
  ]);

  const categoryAgg = await Listing.aggregate([
    {
      $group: {
        _id: '$categorySlug',
        active: {$sum: {$cond: [{$eq: ['$status', 'active']}, 1, 0]}},
        sold: {$sum: {$cond: [{$eq: ['$status', 'sold']}, 1, 0]}},
        reserved: {$sum: {$cond: [{$eq: ['$status', 'reserved']}, 1, 0]}},
      },
    },
  ]);

  const catMap = new Map(categoryAgg.map((c) => [String(c._id), c]));
  const categoryData = categories.map((cat) => {
    const row = catMap.get(cat.slug);
    return {
      name: cat.shortName,
      active: Number(row?.active ?? 0),
      sold: Number(row?.sold ?? 0),
      reserved: Number(row?.reserved ?? 0),
    };
  });

  res.status(200).json({
    stats: {
      totalUsers,
      suspendedUsers,
      totalListings,
      activeListings,
      reservedListings,
      soldListings,
      removedListings,
      pendingReports,
      openRequests,
      completedTransactions,
      categoryData,
    },
    logs: logs.map((l) => ({
      id: String(l._id),
      adminName: l.adminName,
      action: l.action,
      targetType: l.targetType,
      targetLabel: l.targetLabel,
      details: l.details,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}

export async function getAdminStudents(
  _req: Request,
  res: Response
): Promise<void> {
  const users = await User.find({role: 'student'}).sort({createdAt: -1});
  res.status(200).json({
    students: users.map(serializePrivateUser),
  });
}

export async function setStudentAccountStatus(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const status = req.body?.accountStatus === 'suspended' ? 'suspended' : 'active';
  const student = await User.findById(req.params.id);
  if (!student || student.role !== 'student') {
    throw new AppError('Student account not found.', 404);
  }
  student.accountStatus = status;
  await student.save();

  await ModerationLog.create({
    collegeId: req.user.collegeId,
    adminId: req.user._id,
    adminName: req.user.name,
    action: status === 'suspended' ? 'Suspended Account' : 'Reactivated Account',
    targetType: 'student',
    targetId: student._id,
    targetLabel: student.name,
    details:
      status === 'suspended'
        ? 'Account suspended by campus moderation.'
        : 'Account restored to active status.',
  });

  res.status(200).json({student: serializePrivateUser(student)});
}

export async function getAdminListings(
  _req: Request,
  res: Response
): Promise<void> {
  const items = await Listing.find()
    .populate('sellerId', 'name department semester hostelOrArea ratingAvg ratingCount completedSalesCount createdAt')
    .sort({createdAt: -1})
    .limit(100);

  res.status(200).json({
    items: items.map((i) =>
      serializeListing(i, i.sellerId as unknown as Parameters<typeof serializeListing>[1])
    ),
  });
}

export async function moderateListing(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found.', 404);

  const action = req.body?.action === 'restore' ? 'restore' : 'remove';
  const reason = String(req.body?.reason || '').trim();

  if (action === 'remove') {
    listing.status = 'removed';
    listing.removedReason =
      reason || 'Removed for violating campus marketplace guidelines.';
  } else {
    listing.status = 'active';
    listing.removedReason = undefined;
  }
  await listing.save();

  await ModerationLog.create({
    collegeId: req.user.collegeId,
    adminId: req.user._id,
    adminName: req.user.name,
    action: action === 'remove' ? 'Removed Listing' : 'Restored Listing',
    targetType: 'listing',
    targetId: listing._id,
    targetLabel: listing.title,
    details: listing.removedReason || 'Restored to active catalog.',
  });

  res.status(200).json({listing: serializeListing(listing)});
}

export async function getAdminReports(
  _req: Request,
  res: Response
): Promise<void> {
  const reports = await Report.find()
    .populate('reporterId', 'name')
    .sort({createdAt: -1})
    .limit(100);

  res.status(200).json({
    reports: reports.map((r) => ({
      id: String(r._id),
      targetType: r.targetType,
      targetId: String(r.targetId),
      targetLabel: r.targetLabel,
      reporterName:
        (r.reporterId as unknown as {name?: string})?.name ?? 'Student',
      reason: r.reason,
      details: r.details,
      status: r.status,
      adminNote: r.adminNote,
      createdAt: r.createdAt.toISOString(),
      resolvedAt: r.resolvedAt?.toISOString(),
    })),
  });
}

export async function resolveReport(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const report = await Report.findById(req.params.id);
  if (!report) throw new AppError('Report not found.', 404);

  const action = String(req.body?.action || 'dismiss');
  const note = String(req.body?.adminNote || '').trim();

  if (action === 'remove_listing' && report.targetType === 'listing') {
    await Listing.updateOne(
      {_id: report.targetId},
      {
        $set: {
          status: 'removed',
          removedReason: note || `Removed after report: ${report.reason}`,
        },
      }
    );
    report.status = 'reviewed';
    report.adminNote = note || 'Listing removed after moderation review.';
  } else if (action === 'suspend_user' && report.targetType === 'user') {
    await User.updateOne(
      {_id: report.targetId, role: 'student'},
      {$set: {accountStatus: 'suspended'}}
    );
    report.status = 'reviewed';
    report.adminNote = note || 'User suspended after moderation review.';
  } else {
    report.status = 'dismissed';
    report.adminNote = note || 'Reviewed and dismissed.';
  }

  report.resolvedBy = req.user._id;
  report.resolvedAt = new Date();
  await report.save();

  await ModerationLog.create({
    collegeId: req.user.collegeId,
    adminId: req.user._id,
    adminName: req.user.name,
    action: `Report: ${action}`,
    targetType: 'report',
    targetId: report._id,
    targetLabel: report.targetLabel,
    details: report.adminNote,
  });

  res.status(200).json({report});
}

export async function getAdminCategories(
  _req: Request,
  res: Response
): Promise<void> {
  const categories = await Category.find().sort({sortOrder: 1, name: 1});
  res.status(200).json({
    categories: categories.map((c) => ({
      id: String(c._id),
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      description: c.description,
      active: c.active,
    })),
  });
}

export async function createAdminCategory(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const name = String(req.body?.name || '').trim();
  const shortName = String(req.body?.shortName || name).trim();
  const description = String(req.body?.description || '').trim();
  if (!name) throw new AppError('Category name is required.', 400);

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!slug) throw new AppError('Invalid category name.', 400);

  const exists = await Category.findOne({slug});
  if (exists) throw new AppError('Category already exists.', 409);

  const created = await Category.create({
    slug,
    name,
    shortName,
    description: description || 'Campus marketplace category.',
    active: true,
  });

  await ModerationLog.create({
    collegeId: req.user.collegeId,
    adminId: req.user._id,
    adminName: req.user.name,
    action: 'Created Category',
    targetType: 'category',
    targetLabel: created.name,
    details: 'Added new category.',
  });

  res.status(201).json({category: created});
}

export async function updateAdminCategory(
  req: Request,
  res: Response
): Promise<void> {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new AppError('Category not found.', 404);
  if (typeof req.body?.name === 'string') cat.name = req.body.name.trim();
  if (typeof req.body?.shortName === 'string')
    cat.shortName = req.body.shortName.trim();
  if (typeof req.body?.description === 'string')
    cat.description = req.body.description.trim();
  if (typeof req.body?.active === 'boolean') cat.active = req.body.active;
  await cat.save();
  res.status(200).json({category: cat});
}

export async function getAdminAnnouncements(
  _req: Request,
  res: Response
): Promise<void> {
  const items = await Announcement.find().sort({pinned: -1, createdAt: -1});
  res.status(200).json({
    announcements: items.map((a) => ({
      id: String(a._id),
      title: a.title,
      body: a.body,
      category: a.category,
      pinned: a.pinned,
      active: a.active,
      publishedBy: a.publishedBy,
      createdAt: a.createdAt.toISOString(),
    })),
  });
}

export async function createAdminAnnouncement(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) throw new AppError('Authentication required', 401);
  const title = String(req.body?.title || '').trim();
  const body = String(req.body?.body || '').trim();
  const category = req.body?.category || 'Notice';
  const pinned = Boolean(req.body?.pinned);

  if (title.length < 4 || body.length < 10) {
    throw new AppError(
      'Title (min 4 chars) and message (min 10 chars) are required.',
      400
    );
  }

  const created = await Announcement.create({
    collegeId: req.user.collegeId,
    title,
    body,
    category,
    pinned,
    active: true,
    publishedBy: req.user.name,
  });

  res.status(201).json({announcement: created});
}

export async function updateAdminAnnouncement(
  req: Request,
  res: Response
): Promise<void> {
  const item = await Announcement.findById(req.params.id);
  if (!item) throw new AppError('Announcement not found.', 404);
  if (typeof req.body?.pinned === 'boolean') item.pinned = req.body.pinned;
  if (typeof req.body?.active === 'boolean') item.active = req.body.active;
  await item.save();
  res.status(200).json({announcement: item});
}

export async function deleteAdminAnnouncement(
  req: Request,
  res: Response
): Promise<void> {
  await Announcement.deleteOne({_id: req.params.id});
  res.status(200).json({ok: true});
}

export async function getModerationLogs(
  _req: Request,
  res: Response
): Promise<void> {
  const logs = await ModerationLog.find().sort({createdAt: -1}).limit(100);
  res.status(200).json({
    logs: logs.map((l) => ({
      id: String(l._id),
      adminName: l.adminName,
      action: l.action,
      targetType: l.targetType,
      targetLabel: l.targetLabel,
      details: l.details,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}
