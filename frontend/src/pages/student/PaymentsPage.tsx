import {useMemo, useState, type FormEvent} from 'react';
import {useSearchParams} from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {authService} from '@/src/services/authService';
import {notificationService} from '@/src/services/notificationService';
import {productService} from '@/src/services/productService';
import {transactionService} from '@/src/services/transactionService';
import type {PaymentMethod, PaymentTransaction} from '@/src/types/marketplace';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

export function PaymentsPage() {
  useDocumentTitle('Direct Payments — Santheza');
  const [params] = useSearchParams();
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();

  const preselectedProductId = params.get('product') ?? '';
  const preselectedProduct = preselectedProductId
    ? productService.getProductById(preselectedProductId)
    : undefined;
  const preselectedSeller = preselectedProduct
    ? authService.getUserById(preselectedProduct.sellerId)
    : undefined;

  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});

  const transactions = useMemo(() => {
    if (!user) return [];
    return transactionService.getTransactionsForUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion]);

  const handleInitiate = (e: FormEvent) => {
    e.preventDefault();
    if (!user || !preselectedProduct || !preselectedSeller) return;
    if (preselectedProduct.sellerId === user.id) {
      showToast('You cannot initiate a payment for your own listing.');
      return;
    }

    const txn = transactionService.createOrInitiatePayment({
      productId: preselectedProduct.id,
      productTitle: preselectedProduct.title,
      amountInr: preselectedProduct.priceInr,
      buyerId: user.id,
      sellerId: preselectedSeller.id,
      method,
      sellerUpiMock: preselectedSeller.upiHandleMock || 'seller@mockupi',
      paymentReference: reference,
      note,
      markInitiated: true,
    });

    notificationService.pushNotification({
      userId: preselectedSeller.id,
      type: 'payment_update',
      title: `Payment marked initiated (${method})`,
      body: `${user.name} submitted reference ${txn.paymentReference} for "${preselectedProduct.title}". Confirm receipt only after verifying in your app.`,
      link: '/dashboard/payments',
    });

    setReference('');
    setNote('');
    refreshAll();
    showToast('Payment marked initiated. Waiting for seller confirmation.');
  };

  const handleConfirm = (txn: PaymentTransaction) => {
    transactionService.sellerConfirmReceipt(txn.id);
    notificationService.pushNotification({
      userId: txn.buyerId,
      type: 'payment_update',
      title: 'Seller confirmed payment receipt',
      body: `Receipt confirmed for "${txn.productTitle}" (${formatInr(txn.amountInr)}).`,
      link: '/dashboard/payments',
    });
    refreshAll();
    showToast('Receipt confirmed.');
  };

  const handleReject = (txn: PaymentTransaction) => {
    const reason =
      rejectNotes[txn.id]?.trim() ||
      'Payment not visible in my account yet. Please double-check the reference.';
    transactionService.sellerRejectReceipt(txn.id, reason);
    notificationService.pushNotification({
      userId: txn.buyerId,
      type: 'payment_update',
      title: 'Payment confirmation declined',
      body: `Seller declined confirmation for "${txn.productTitle}": ${reason}`,
      link: '/dashboard/payments',
    });
    refreshAll();
    showToast('Marked as not received.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Direct Payment Coordination
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Santheza never processes or holds money. Coordinate UPI or Cash
          handovers directly on campus.
        </p>
      </div>

      {/* Mandatory safety disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold">Important: Payment references are NOT proof of payment</p>
          <p className="mt-0.5 text-xs text-amber-900">
            Entering a simulated UPI reference simply notifies the seller to
            check their own bank/UPI app. Always inspect the item in person at
            GCEM before transferring money.
          </p>
        </div>
      </div>

      {/* Optional initiation card when coming from product or conversation */}
      {preselectedProduct &&
        preselectedSeller &&
        user &&
        preselectedProduct.sellerId !== user.id && (
          <form
            onSubmit={handleInitiate}
            className="rounded-3xl border border-[#0b1812]/12 bg-white p-6 shadow-sm"
          >
            <h2 className="font-display text-lg font-bold text-[#0b1812]">
              Coordinate Payment for {preselectedProduct.title}
            </h2>
            <p className="mt-1 text-xs text-[#5b6e64]">
              Seller: <strong>{preselectedSeller.name}</strong> · Amount:{' '}
              <strong className="font-mono">
                {formatInr(preselectedProduct.priceInr)}
              </strong>
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                  Payment Method
                </label>
                <div className="flex gap-2">
                  {(['UPI', 'Cash'] as PaymentMethod[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMethod(opt)}
                      className={`flex-1 rounded-xl border py-2.5 text-sm font-semibold transition ${
                        method === opt
                          ? 'border-[#0b1812] bg-[#0b1812] text-white'
                          : 'border-[#0b1812]/15 text-[#4c5e54]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                  {method === 'UPI'
                    ? 'Seller Mock UPI Handle'
                    : 'Campus Handover Note'}
                </label>
                <div className="rounded-xl border border-[#0b1812]/12 bg-[#f3f7f1] px-4 py-2.5 font-mono text-sm text-[#0b1812]">
                  {method === 'UPI'
                    ? preselectedSeller.upiHandleMock || 'seller@mockupi'
                    : preselectedProduct.pickupPoint}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                  Payment Reference (optional, mock only)
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder={
                    method === 'UPI'
                      ? 'e.g. UPI-MOCK-123456'
                      : 'e.g. CASH-LIBRARY-4PM'
                  }
                  className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 font-mono text-sm outline-none focus:border-[#0b1812]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                  Note to Seller
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Handover location & time"
                  className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm outline-none focus:border-[#0b1812]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#19382a]"
              >
                <CreditCard className="h-4 w-4 text-[#a3e635]" />
                Mark Payment Initiated
              </button>
            </div>
          </form>
        )}

      {/* Transaction History */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Transaction History ({transactions.length})
        </h2>

        {transactions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-12 text-center text-sm text-[#5b6e64]">
            No payment coordination records yet.
          </div>
        ) : (
          transactions.map((txn) => {
            const isSeller = user?.id === txn.sellerId;
            const peer = authService.getUserById(
              isSeller ? txn.buyerId : txn.sellerId
            );
            const canRespond =
              isSeller &&
              (txn.status === 'payment_initiated' ||
                txn.status === 'awaiting_payment');

            return (
              <div
                key={txn.id}
                className="rounded-2xl border border-[#0b1812]/10 bg-white p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          txn.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : txn.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : txn.status === 'payment_initiated'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {txn.status === 'confirmed' && (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {txn.status === 'rejected' && (
                          <XCircle className="h-3 w-3" />
                        )}
                        {txn.status === 'payment_initiated' && (
                          <Clock className="h-3 w-3" />
                        )}
                        {txn.status === 'awaiting_payment' && (
                          <ShieldAlert className="h-3 w-3" />
                        )}
                        {txn.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-medium text-[#5b6e64]">
                        {isSeller ? 'Incoming (Seller)' : 'Outgoing (Buyer)'} ·{' '}
                        {txn.method}
                      </span>
                      <span className="text-xs text-[#73867c]">
                        {formatRelativeDate(txn.updatedAt)}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-bold text-[#0b1812]">
                      {txn.productTitle}
                    </h3>
                    <p className="mt-1 text-xs text-[#54685d]">
                      With <strong>{peer?.name ?? 'Student'}</strong> · Ref:{' '}
                      <span className="font-mono font-semibold">
                        {txn.paymentReference}
                      </span>
                      {txn.method === 'UPI' && ` · ${txn.sellerUpiMock}`}
                    </p>
                    {txn.note && (
                      <p className="mt-1 text-xs text-[#64786d]">
                        Buyer note: {txn.note}
                      </p>
                    )}
                    {txn.sellerNote && (
                      <p className="mt-1 text-xs font-medium text-[#1c4b35]">
                        Seller response: {txn.sellerNote}
                      </p>
                    )}
                  </div>

                  <p className="font-mono text-lg font-bold text-[#0b1812]">
                    {formatInr(txn.amountInr)}
                  </p>
                </div>

                {canRespond && (
                  <div className="mt-4 flex flex-col gap-2 border-t border-[#0b1812]/8 pt-4 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={rejectNotes[txn.id] ?? ''}
                      onChange={(e) =>
                        setRejectNotes((prev) => ({
                          ...prev,
                          [txn.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note (required when declining)"
                      className="flex-1 rounded-xl border border-[#0b1812]/12 bg-[#fafcfa] px-3.5 py-2 text-xs outline-none focus:border-[#0b1812]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleConfirm(txn)}
                        className="rounded-xl bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19382a]"
                      >
                        Confirm Receipt
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(txn)}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
