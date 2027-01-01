import type {AdminActivityLog, ListingReport} from '@/src/types/marketplace';

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const mockReports: ListingReport[] = [
  {
    id: 'rep-seed-1',
    targetType: 'listing',
    productId: 'item-steel-electric-kettle',
    productTitle: '1.5L Stainless Steel Electric Kettle (Auto Shut-Off)',
    reporterId: 'seller-rohan',
    reporterName: 'Rohan Deshmukh',
    reason: 'Misleading description or price',
    details: 'Hostel Block A guidelines restrict high-wattage kettles; please verify seller note.',
    status: 'pending',
    createdAt: daysAgoIso(1),
  },
  {
    id: 'rep-seed-2',
    targetType: 'listing',
    productId: 'item-expired-sample',
    productTitle: 'Old Semester Printed Notes Pack (Expired Sample)',
    reporterId: 'seller-meghana',
    reporterName: 'Meghana Kulkarni',
    reason: 'Suspected scam or duplicate',
    details: 'Duplicate posting of old notes.',
    status: 'dismissed',
    adminNote: 'Listing already expired past 30-day cycle.',
    createdAt: daysAgoIso(5),
    resolvedAt: daysAgoIso(4),
  },
];

export const mockAdminLogs: AdminActivityLog[] = [
  {
    id: 'log-1',
    adminId: 'admin-santheza',
    adminName: 'Priya Menon',
    action: 'Rejected Verification',
    targetType: 'student',
    targetLabel: 'Siddharth Menon (1GD24EC055)',
    details: 'College ID photo was cropped; requested clearer re-upload.',
    createdAt: daysAgoIso(3),
  },
  {
    id: 'log-2',
    adminId: 'admin-santheza',
    adminName: 'Priya Menon',
    action: 'Dismissed Report',
    targetType: 'report',
    targetLabel: 'Old Semester Printed Notes Pack',
    details: 'Already expired automatically after 30 days.',
    createdAt: daysAgoIso(4),
  },
  {
    id: 'log-3',
    adminId: 'admin-santheza',
    adminName: 'Priya Menon',
    action: 'Approved Verification',
    targetType: 'student',
    targetLabel: 'Meghana Kulkarni (1GD23EC027)',
    details: 'GCEM ID card matched USN and department records.',
    createdAt: daysAgoIso(8),
  },
];
