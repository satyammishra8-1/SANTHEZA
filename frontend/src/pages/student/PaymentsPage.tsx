import {useEffect, useState, type FormEvent} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Handshake,
  Star,
  XCircle,
} from 'lucide-react';
import {Modal} from '@/src/components/ui/Modal';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiOffer, ApiTransaction} from '@/src/types/api';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

const REVIEW_TAGS = ['On time', 'Fair price', 'As described', 'Polite'];

export function PaymentsPage() {
  useDocumentTitle('Offers & Handovers — Santheza');
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();

  const [offers, setOffers] = useState<ApiOffer[]>([]);
  const [transactions, setTransactions] = useState<ApiTransaction[]>([]);
  const [counterTarget, setCounterTarget] = useState<ApiOffer | null>(null);
  const [counterAmount, setCounterAmount] = useState('');
  const [counterMsg, setCounterMsg] = useState('');

  const [reviewTarget, setReviewTarget] = useState<ApiTransaction | null>(null);
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['On time']);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!user) return;
    apiRequest<{offers: ApiOffer[]}>('/api/offers/mine')
      .then((res) => setOffers(res.offers))
      .catch(() => setOffers([]));
    apiRequest<{transactions: ApiTransaction[]}>('/api/transactions/mine')
      .then((res) => setTransactions(res.transactions))
      .catch(() => setTransactions([]));
  }, [user, catalogVersion]);

  const respondOffer = async (
    offerId: string,
    action: 'accept' | 'decline'
  ) => {
    try {
      await apiRequest(`/api/offers/${offerId}/respond`, {
        method: 'POST',
        body: JSON.stringify({action}),
      });
      refreshAll();
      showToast(
        action === 'accept'
          ? 'Offer accepted! Item is now reserved.'
          : 'Offer declined.'
      );
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const submitCounter = async (e: FormEvent) => {
    e.preventDefault();
    if (!counterTarget) return;
    try {
      await apiRequest(`/api/offers/${counterTarget.id}/respond`, {
        method: 'POST',
        body: JSON.stringify({
          action: 'counter',
          counterAmountInr: Number(counterAmount),
          counterMessage: counterMsg.trim() || undefined,
        }),
      });
      setCounterTarget(null);
      setCounterAmount('');
      setCounterMsg('');
      refreshAll();
      showToast('Counteroffer sent.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Counteroffer failed.');
    }
  };

  const acceptCounter = async (offerId: string) => {
    try {
      await apiRequest(`/api/offers/${offerId}/accept-counter`, {
        method: 'POST',
      });
      refreshAll();
      showToast('Counteroffer accepted! Item is reserved for you.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const withdrawOffer = async (offerId: string) => {
    try {
      await apiRequest(`/api/offers/${offerId}/withdraw`, {method: 'POST'});
      refreshAll();
      showToast('Offer withdrawn.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const confirmHandover = async (txnId: string) => {
    try {
      await apiRequest(`/api/transactions/${txnId}/confirm`, {method: 'POST'});
      refreshAll();
      showToast('Handover confirmation recorded.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const cancelHandover = async (txnId: string) => {
    try {
      await apiRequest(`/api/transactions/${txnId}/cancel`, {method: 'POST'});
      refreshAll();
      showToast('Handover cancelled and listing restored.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await apiRequest('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          transactionId: reviewTarget.id,
          rating,
          tags: selectedTags,
          comment: comment.trim() || undefined,
        }),
      });
      setReviewTarget(null);
      setComment('');
      refreshAll();
      showToast('Review submitted!');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Review failed.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Offers & Campus Handovers
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Negotiate offers, reserve items, confirm in-person handovers, and
          leave two-way reviews.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold">Safe Campus Handover Rule</p>
          <p className="mt-0.5 text-xs text-amber-900">
            Santheza never holds money or processes payments. Always inspect
            items in person at a public GCEM spot before paying directly via
            UPI or Cash.
          </p>
        </div>
      </div>

      {/* Planned & Completed Transactions */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Campus Handovers ({transactions.length})
        </h2>
        {transactions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-10 text-center text-sm text-[#5b6e64]">
            No active or completed handovers yet. Accept an offer to reserve an
            item and plan a handover.
          </div>
        ) : (
          transactions.map((txn) => {
            const isBuyer = user?.id === txn.buyer?.id;
            const myConfirmed = isBuyer
              ? txn.buyerConfirmed
              : txn.sellerConfirmed;
            const otherConfirmed = isBuyer
              ? txn.sellerConfirmed
              : txn.buyerConfirmed;

            return (
              <div
                key={txn.id}
                className="rounded-2xl border border-[#0b1812]/10 bg-white p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          txn.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : txn.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {txn.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-[#5b6e64]">
                        {isBuyer ? 'Buying from' : 'Selling to'}{' '}
                        <strong>
                          {isBuyer ? txn.seller?.name : txn.buyer?.name}
                        </strong>
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-[#0b1812]">
                      {txn.listing?.title ?? 'Campus Item'}
                    </h3>
                    <p className="mt-1 text-xs text-[#54685d]">
                      Pickup: <strong>{txn.pickupPoint}</strong> ·{' '}
                      {txn.scheduledAt || 'Coordinate in chat'}
                    </p>
                  </div>

                  <p className="font-mono text-lg font-bold text-[#0b1812]">
                    {txn.agreedAmountInr === 0
                      ? 'FREE'
                      : formatInr(txn.agreedAmountInr)}
                  </p>
                </div>

                {txn.status === 'handover_planned' && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#0b1812]/8 pt-4">
                    <p className="text-xs text-[#5b6e64]">
                      {myConfirmed
                        ? 'You confirmed completion. Waiting for peer confirmation.'
                        : otherConfirmed
                          ? 'Peer confirmed completion. Confirm once handover is done.'
                          : 'Both buyer and seller must confirm after inspecting & handing over.'}
                    </p>
                    <div className="flex gap-2">
                      {!myConfirmed && (
                        <button
                          type="button"
                          onClick={() => void confirmHandover(txn.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19382a] cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#a3e635]" />
                          Confirm Handover Done
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void cancelHandover(txn.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {txn.status === 'completed' && !txn.hasReviewed && (
                  <div className="mt-4 flex justify-end border-t border-[#0b1812]/8 pt-4">
                    <button
                      type="button"
                      onClick={() => setReviewTarget(txn)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#a3e635] px-4 py-2 text-xs font-bold text-[#07110d] cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Leave Campus Review
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Offers */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Negotiations & Offers ({offers.length})
        </h2>
        {offers.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-10 text-center text-sm text-[#5b6e64]">
            No price offers sent or received yet.
          </div>
        ) : (
          offers.map((offer) => {
            const isSeller = user?.id === offer.seller?.id;
            return (
              <div
                key={offer.id}
                className="rounded-2xl border border-[#0b1812]/10 bg-white p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#eef4ea] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#184430]">
                        {offer.status}
                      </span>
                      <span className="text-xs text-[#5b6e64]">
                        {isSeller
                          ? `From ${offer.buyer?.name ?? 'Student'}`
                          : `To ${offer.seller?.name ?? 'Seller'}`}
                      </span>
                      <span className="text-xs text-[#73867c]">
                        {formatRelativeDate(offer.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-[#0b1812]">
                      {offer.listing?.title ?? 'Listing'}
                    </h3>
                    {offer.message && (
                      <p className="mt-1 text-xs text-[#54685d]">
                        "{offer.message}"
                      </p>
                    )}
                    {offer.status === 'countered' &&
                      offer.counterAmountInr !== undefined && (
                        <p className="mt-1 text-xs font-semibold text-[#14533c]">
                          Seller countered with{' '}
                          {formatInr(offer.counterAmountInr)}
                          {offer.counterMessage
                            ? ` — "${offer.counterMessage}"`
                            : ''}
                        </p>
                      )}
                  </div>
                  <p className="font-mono text-lg font-bold text-[#0b1812]">
                    {offer.amountInr === 0 ? 'FREE' : formatInr(offer.amountInr)}
                  </p>
                </div>

                {isSeller && offer.status === 'pending' && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#0b1812]/8 pt-4">
                    <button
                      type="button"
                      onClick={() => void respondOffer(offer.id, 'accept')}
                      className="rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Accept & Reserve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCounterTarget(offer);
                        setCounterAmount(String(offer.amountInr));
                      }}
                      className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold text-[#0b1812] cursor-pointer"
                    >
                      Counteroffer
                    </button>
                    <button
                      type="button"
                      onClick={() => void respondOffer(offer.id, 'decline')}
                      className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {!isSeller &&
                  (offer.status === 'pending' ||
                    offer.status === 'countered') && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#0b1812]/8 pt-4">
                      {offer.status === 'countered' && (
                        <button
                          type="button"
                          onClick={() => void acceptCounter(offer.id)}
                          className="rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          Accept Counteroffer
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void withdrawOffer(offer.id)}
                        className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 cursor-pointer"
                      >
                        Withdraw Offer
                      </button>
                    </div>
                  )}
              </div>
            );
          })
        )}
      </section>

      <Modal
        open={Boolean(counterTarget)}
        onClose={() => setCounterTarget(null)}
        title="Send Counteroffer"
      >
        <form onSubmit={submitCounter} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
              Counter Price (INR) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={counterAmount}
              onChange={(e) => setCounterAmount(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
              Note (optional)
            </label>
            <input
              type="text"
              value={counterMsg}
              onChange={(e) => setCounterMsg(e.target.value)}
              placeholder="e.g. Lowest I can go is ₹750 at Library"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCounterTarget(null)}
              className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0b1812] px-5 py-2 text-xs font-bold text-white"
            >
              Send Counteroffer
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Review Campus Handover"
      >
        <form onSubmit={submitReview} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Rating
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border cursor-pointer ${
                    rating >= n
                      ? 'border-amber-400 bg-amber-50 text-amber-600'
                      : 'border-[#0b1812]/15 text-[#7d8c84]'
                  }`}
                >
                  <Star
                    className="h-4 w-4"
                    fill={rating >= n ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Quick Tags
            </label>
            <div className="flex flex-wrap gap-2">
              {REVIEW_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setSelectedTags((prev) =>
                        active ? prev.filter((t) => t !== tag) : [...prev, tag]
                      )
                    }
                    className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#0b1812] text-white'
                        : 'border border-[#0b1812]/15 text-[#4c5e54]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Comment (optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the campus exchange?"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] p-3 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewTarget(null)}
              className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-5 py-2 text-xs font-bold text-white"
            >
              <Handshake className="h-3.5 w-3.5 text-[#a3e635]" />
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
