import {STORAGE_KEYS} from '@/src/config/constants';
import {mockReports} from '@/src/data/adminSeed';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {
  EnquiryDraft,
  ListingReport,
  PaymentMethod,
  ReportReason,
} from '@/src/types/marketplace';

export const interactionService = {
  getEnquiries(): EnquiryDraft[] {
    const raw = readStorage<EnquiryDraft[]>(STORAGE_KEYS.ENQUIRIES, []);
    return Array.isArray(raw) ? raw : [];
  },

  submitEnquiry(payload: {
    productId: string;
    productTitle: string;
    buyerName: string;
    buyerContact: string;
    message: string;
    preferredPayment: PaymentMethod;
  }): EnquiryDraft {
    const newEntry: EnquiryDraft = {
      id: `enq-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    const existing = this.getEnquiries();
    writeStorage(STORAGE_KEYS.ENQUIRIES, [newEntry, ...existing]);
    return newEntry;
  },

  getReports(): ListingReport[] {
    const raw = readStorage<ListingReport[] | null>(STORAGE_KEYS.REPORTS, null);
    if (raw && Array.isArray(raw) && raw.length > 0) return raw;
    writeStorage(STORAGE_KEYS.REPORTS, mockReports);
    return mockReports;
  },

  submitReport(payload: {
    productId: string;
    productTitle: string;
    reason: ReportReason;
    details: string;
    targetType?: 'listing' | 'user';
    reportedUserId?: string;
    reporterId?: string;
    reporterName?: string;
  }): ListingReport {
    const newReport: ListingReport = {
      id: `rep-${Date.now()}`,
      targetType: payload.targetType ?? 'listing',
      productId: payload.productId,
      productTitle: payload.productTitle,
      reportedUserId: payload.reportedUserId,
      reporterId: payload.reporterId,
      reporterName: payload.reporterName ?? 'Campus Visitor',
      reason: payload.reason,
      details: payload.details,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const existing = this.getReports();
    writeStorage(STORAGE_KEYS.REPORTS, [newReport, ...existing]);
    return newReport;
  },
};
