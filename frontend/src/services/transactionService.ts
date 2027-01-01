import {STORAGE_KEYS} from '@/src/config/constants';
import {mockTransactions} from '@/src/data/transactions';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {PaymentMethod, PaymentTransaction} from '@/src/types/marketplace';

function getStoredTransactions(): PaymentTransaction[] {
  const stored = readStorage<PaymentTransaction[] | null>(
    STORAGE_KEYS.TRANSACTIONS,
    null
  );
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.TRANSACTIONS, mockTransactions);
  return mockTransactions;
}

export const transactionService = {
  getAllTransactions(): PaymentTransaction[] {
    return getStoredTransactions().sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  getTransactionsForUser(userId: string): PaymentTransaction[] {
    return this.getAllTransactions().filter(
      (t) => t.buyerId === userId || t.sellerId === userId
    );
  },

  createOrInitiatePayment(input: {
    productId: string;
    productTitle: string;
    amountInr: number;
    buyerId: string;
    sellerId: string;
    method: PaymentMethod;
    sellerUpiMock: string;
    paymentReference: string;
    note?: string;
    markInitiated: boolean;
  }): PaymentTransaction {
    const now = new Date().toISOString();
    const record: PaymentTransaction = {
      id: `txn-${Date.now()}`,
      productId: input.productId,
      productTitle: input.productTitle,
      amountInr: input.amountInr,
      buyerId: input.buyerId,
      sellerId: input.sellerId,
      method: input.method,
      sellerUpiMock: input.sellerUpiMock,
      paymentReference:
        input.paymentReference.trim() ||
        (input.method === 'Cash'
          ? 'CASH-ON-CAMPUS'
          : `UPI-REF-${Math.floor(100000 + Math.random() * 900000)}`),
      status: input.markInitiated ? 'payment_initiated' : 'awaiting_payment',
      note: input.note?.trim(),
      createdAt: now,
      updatedAt: now,
    };
    const all = getStoredTransactions();
    writeStorage(STORAGE_KEYS.TRANSACTIONS, [record, ...all]);
    return record;
  },

  sellerConfirmReceipt(
    id: string,
    sellerNote?: string
  ): PaymentTransaction | null {
    const all = getStoredTransactions();
    const index = all.findIndex((t) => t.id === id);
    if (index === -1) return null;
    const updated: PaymentTransaction = {
      ...all[index],
      status: 'confirmed',
      sellerNote:
        sellerNote?.trim() || 'Seller confirmed receipt directly.',
      updatedAt: new Date().toISOString(),
    };
    const next = [...all];
    next[index] = updated;
    writeStorage(STORAGE_KEYS.TRANSACTIONS, next);
    return updated;
  },

  sellerRejectReceipt(
    id: string,
    sellerNote: string
  ): PaymentTransaction | null {
    const all = getStoredTransactions();
    const index = all.findIndex((t) => t.id === id);
    if (index === -1) return null;
    const updated: PaymentTransaction = {
      ...all[index],
      status: 'rejected',
      sellerNote: sellerNote.trim(),
      updatedAt: new Date().toISOString(),
    };
    const next = [...all];
    next[index] = updated;
    writeStorage(STORAGE_KEYS.TRANSACTIONS, next);
    return updated;
  },
};
