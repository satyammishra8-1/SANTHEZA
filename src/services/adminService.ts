import {STORAGE_KEYS} from '@/src/config/constants';
import {mockAdminLogs, mockReports} from '@/src/data/adminSeed';
import {authService} from '@/src/services/authService';
import {productService} from '@/src/services/productService';
import {readStorage, writeStorage} from '@/src/services/storage';
import {transactionService} from '@/src/services/transactionService';
import type {
  AdminActivityLog,
  ListingReport,
  UserAccount,
} from '@/src/types/marketplace';

function getStoredLogs(): AdminActivityLog[] {
  const stored = readStorage<AdminActivityLog[] | null>(
    STORAGE_KEYS.ADMIN_LOGS,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.ADMIN_LOGS, mockAdminLogs);
  return mockAdminLogs;
}

function getStoredReports(): ListingReport[] {
  const stored = readStorage<ListingReport[] | null>(
    STORAGE_KEYS.REPORTS,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.REPORTS, mockReports);
  return mockReports;
}

export const adminService = {
  getLogs(): AdminActivityLog[] {
    return getStoredLogs().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  logAction(
    admin: Pick<UserAccount, 'id' | 'name'>,
    payload: {
      action: string;
      targetType: AdminActivityLog['targetType'];
      targetLabel: string;
      details: string;
    }
  ): AdminActivityLog {
    const entry: AdminActivityLog = {
      id: `log-${Date.now()}`,
      adminId: admin.id,
      adminName: admin.name,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const all = getStoredLogs();
    writeStorage(STORAGE_KEYS.ADMIN_LOGS, [entry, ...all]);
    return entry;
  },

  getReports(): ListingReport[] {
    return getStoredReports().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  dismissReport(
    reportId: string,
    adminNote: string,
    admin: Pick<UserAccount, 'id' | 'name'>
  ): ListingReport | null {
    const all = getStoredReports();
    const index = all.findIndex((r) => r.id === reportId);
    if (index === -1) return null;
    const updated: ListingReport = {
      ...all[index],
      status: 'dismissed',
      adminNote: adminNote.trim() || 'Reviewed and dismissed.',
      resolvedAt: new Date().toISOString(),
    };
    const next = [...all];
    next[index] = updated;
    writeStorage(STORAGE_KEYS.REPORTS, next);
    this.logAction(admin, {
      action: 'Dismissed Report',
      targetType: 'report',
      targetLabel: updated.productTitle,
      details: updated.adminNote || 'Report dismissed after review.',
    });
    return updated;
  },

  removeListingFromReport(
    reportId: string,
    adminNote: string,
    admin: Pick<UserAccount, 'id' | 'name'>
  ): ListingReport | null {
    const all = getStoredReports();
    const index = all.findIndex((r) => r.id === reportId);
    if (index === -1) return null;
    const target = all[index];
    const reason =
      adminNote.trim() || `Removed after report: ${target.reason}`;

    if (target.productId && target.targetType !== 'user') {
      productService.removeListingAdmin(target.productId, reason);
    }

    const updated: ListingReport = {
      ...target,
      status: 'reviewed',
      adminNote: reason,
      resolvedAt: new Date().toISOString(),
    };
    const next = [...all];
    next[index] = updated;
    writeStorage(STORAGE_KEYS.REPORTS, next);
    this.logAction(admin, {
      action: 'Removed Reported Listing',
      targetType: 'report',
      targetLabel: target.productTitle,
      details: reason,
    });
    return updated;
  },

  getOverviewStats() {
    const students = authService.getStudents();
    const products = productService.getAllProductsForAdmin();
    const reports = this.getReports();
    const categories = productService.getAllCategories();
    const transactions = transactionService.getAllTransactions();

    const categoryData = categories.map((cat) => {
      const catProducts = products.filter((p) => p.categorySlug === cat.slug);
      return {
        name: cat.shortName,
        active: catProducts.filter((p) => p.status === 'active').length,
        sold: catProducts.filter((p) => p.status === 'sold').length,
        expired: catProducts.filter((p) => p.status === 'expired').length,
      };
    });

    const activityData = [
      {week: 'Wk 1', listings: 4, enquiries: 9, sold: 2},
      {week: 'Wk 2', listings: 6, enquiries: 14, sold: 3},
      {week: 'Wk 3', listings: 5, enquiries: 18, sold: 4},
      {week: 'Wk 4', listings: 8, enquiries: 23, sold: 5},
      {
        week: 'Current',
        listings: products.filter((p) => p.status === 'active').length,
        enquiries: 26,
        sold: products.filter((p) => p.status === 'sold').length + transactions.filter((t) => t.status === 'confirmed').length,
      },
    ];

    return {
      totalStudents: students.length,
      verifiedStudents: students.filter((s) => s.verificationStatus === 'verified').length,
      pendingVerifications: students.filter((s) => s.verificationStatus === 'pending').length,
      suspendedStudents: students.filter((s) => s.accountStatus === 'suspended').length,
      totalListings: products.length,
      activeListings: products.filter((p) => p.status === 'active').length,
      soldListings: products.filter((p) => p.status === 'sold').length,
      expiredListings: products.filter((p) => p.status === 'expired').length,
      removedListings: products.filter((p) => p.status === 'removed').length,
      pendingReports: reports.filter((r) => r.status === 'pending').length,
      totalTransactions: transactions.length,
      categoryData,
      activityData,
    };
  },
};
