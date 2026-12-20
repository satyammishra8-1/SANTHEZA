import type {PaymentTransaction} from '@/src/types/marketplace';

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const mockTransactions: PaymentTransaction[] = [
  {
    id: 'txn-101',
    productId: 'item-wireless-headphones',
    productTitle: 'Over-Ear Wireless ANC Headphones (Matte Slate)',
    amountInr: 2200,
    buyerId: 'seller-karthik',
    sellerId: 'seller-ananya',
    method: 'UPI',
    sellerUpiMock: 'ananya.rao@mockupi',
    paymentReference: 'UPI-MOCK-49201831',
    status: 'payment_initiated',
    note: 'Transferred after inspecting earpads near Canteen Lawn.',
    createdAt: daysAgoIso(1),
    updatedAt: daysAgoIso(1),
  },
  {
    id: 'txn-102',
    productId: 'item-vtu-core-bundle',
    productTitle: 'VTU Engineering Core Textbooks Bundle (3 Hardcovers)',
    amountInr: 780,
    buyerId: 'seller-rohan',
    sellerId: 'seller-ananya',
    method: 'Cash',
    sellerUpiMock: 'ananya.rao@mockupi',
    paymentReference: 'CASH-HANDOVER-PENDING',
    status: 'awaiting_payment',
    note: 'Meeting at Central Library portico at 4:15 PM.',
    createdAt: daysAgoIso(2),
    updatedAt: daysAgoIso(2),
  },
  {
    id: 'txn-103',
    productId: 'item-mini-drafter-board',
    productTitle: 'A2 Engineering Mini Drafter & Drawing Sheet Tube',
    amountInr: 650,
    buyerId: 'seller-ananya',
    sellerId: 'seller-vikram',
    method: 'UPI',
    sellerUpiMock: 'vikram.g@mockupi',
    paymentReference: 'UPI-MOCK-33184902',
    status: 'confirmed',
    note: 'Picked up at Civil Block corridor.',
    sellerNote: 'Received directly on UPI. Thanks!',
    createdAt: daysAgoIso(9),
    updatedAt: daysAgoIso(9),
  },
];
