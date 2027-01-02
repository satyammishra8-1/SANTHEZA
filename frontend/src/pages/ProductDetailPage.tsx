import {
  ArrowLeft,
  CalendarClock,
  Flag,
  Gift,
  Handshake,
  Heart,
  MapPin,
  MessageSquare,
  SearchX,
  Share2,
  Star,
} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {ReportListingModal} from '@/src/components/marketplace/ReportListingModal';
import {Button} from '@/src/components/ui/Button';
import {Container} from '@/src/components/ui/Container';
import {EmptyState} from '@/src/components/ui/EmptyState';
import {Modal} from '@/src/components/ui/Modal';
import {LISTING_VALIDITY_DAYS} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiListing} from '@/src/types/api';
import {
  formatInr,
  formatRelativeDate,
  formatSemester,
  formatShortDate,
  getConditionNote,
  getDaysUntilExpiry,
} from '@/src/utils/format';

export function ProductDetailPage() {
  const {id} = useParams<{id: string}>();
  const navigate = useNavigate();
  const {user, isAuthenticated, isAdmin, isSuspended} = useAuth();
  const {categories, isWishlisted, toggleWishlist, refreshAll, showToast} =
    useMarketplace();

  const [product, setProduct] = useState<ApiListing | null>(null);
  const [related, setRelated] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);

  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [offerPickup, setOfferPickup] = useState('');
  const [offerTime, setOfferTime] = useState('');
  const [offerSubmitting, setOfferSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setActiveImageIdx(0);
    apiRequest<{listing: ApiListing; related: ApiListing[]}>(
      `/api/listings/${id}`
    )
      .then((res) => {
        setProduct(res.listing);
        setRelated(res.related);
        setOfferAmount(String(res.listing.priceInr));
        setOfferPickup(res.listing.pickupPoint);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  useDocumentTitle(product ? product.title : 'Listing — Santheza');

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f6f8f4]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

  if (!product || !product.seller) {
    return (
      <section className="py-24">
        <Container>
          <EmptyState
            icon={SearchX}
            title="Listing not found"
            description="This listing may have been removed, sold, or the link is no longer valid."
            action={
              <Link
                to="/explore"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#14533c] px-5 text-sm font-medium text-[#f4f1ea] hover:bg-[#0e3e2d]"
              >
                Explore active listings
              </Link>
            }
          />
        </Container>
      </section>
    );
  }

  const seller = product.seller;
  const category = categories.find((c) => c.slug === product.categorySlug);
  const saved = isWishlisted(product.id);
  const isOwner = user?.id === product.sellerId;
  const isAvailable = product.status === 'active';
  const daysLeft = getDaysUntilExpiry(product.expiresAt);
  const validityPercent = Math.max(
    0,
    Math.min(100, (daysLeft / LISTING_VALIDITY_DAYS) * 100)
  );
  const savings =
    !product.isFree &&
    product.originalPriceInr &&
    product.originalPriceInr > product.priceInr
      ? Math.round(
          ((product.originalPriceInr - product.priceInr) /
            product.originalPriceInr) *
            100
        )
      : null;

  const initials = seller.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleMessageSeller = async () => {
    if (!isAuthenticated) {
      navigate('/login', {state: {from: `/product/${product.id}`}});
      return;
    }
    if (isOwner) {
      navigate('/dashboard/listings');
      return;
    }
    try {
      const res = await apiRequest<{conversationId: string}>(
        '/api/messages/conversations',
        {
          method: 'POST',
          body: JSON.stringify({listingId: product.id}),
        }
      );
      navigate(`/dashboard/messages/${res.conversationId}`);
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to start chat.'
      );
    }
  };

  const handleOpenOffer = () => {
    if (!isAuthenticated) {
      navigate('/login', {state: {from: `/product/${product.id}`}});
      return;
    }
    setOfferOpen(true);
  };

  const handleMakeOffer = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', {state: {from: `/product/${product.id}`}});
      return;
    }
    setOfferSubmitting(true);
    try {
      await apiRequest('/api/offers', {
        method: 'POST',
        body: JSON.stringify({
          listingId: product.id,
          amountInr: product.isFree ? 0 : Number(offerAmount),
          message: offerMessage.trim() || undefined,
          pickupPoint: offerPickup.trim() || product.pickupPoint,
          proposedTime: offerTime.trim() || undefined,
        }),
      });
      setOfferOpen(false);
      refreshAll();
      showToast('Offer sent to seller!');
      navigate('/dashboard/payments');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to send offer.');
    } finally {
      setOfferSubmitting(false);
    }
  };

  const handleWhatsAppShare = () => {
    const shareUrl = window.location.href;
    const priceLabel = product.isFree ? 'FREE Giveaway' : formatInr(product.priceInr);
    const text = `Check out "${product.title}" (${priceLabel}) on Santheza GCEM · Pickup: ${product.pickupPoint}\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const images = product.images ?? [];
  const currentImg = images[activeImageIdx]?.url;

  return (
    <>
      <section className="bg-[#f6f5f1] pb-24 pt-8 sm:pt-12 lg:pb-20">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#5d6662]"
          >
            <Link to="/" className="hover:text-[#0e1a16] hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/explore" className="hover:text-[#0e1a16] hover:underline">
              Explore
            </Link>
            {category && (
              <>
                <span aria-hidden="true">/</span>
                <Link
                  to={`/category/${category.slug}`}
                  className="hover:text-[#0e1a16] hover:underline"
                >
                  {category.shortName}
                </Link>
              </>
            )}
            <span aria-hidden="true">/</span>
            <span className="max-w-[200px] truncate text-[#0e1a16] sm:max-w-xs">
              {product.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
            <div>
              <div className="overflow-hidden rounded-2xl border border-[#ded9ce] bg-[#eef3ec]">
                <div className="aspect-[4/3] w-full">
                  {currentImg ? (
                    <img
                      src={currentImg}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-semibold text-[#315644]">
                      {category?.name ?? 'Campus Listing'}
                    </div>
                  )}
                </div>
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={img.url + idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                        idx === activeImageIdx
                          ? 'border-[#0b1812]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={`Thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-8 rounded-2xl border border-[#ded9ce] bg-[#faf8f4] p-7 sm:p-8">
                <h2 className="font-display-serif text-2xl font-medium tracking-[-0.02em] text-[#0e1a16]">
                  About this item
                </h2>
                <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#434d49]">
                  {product.description}
                </p>
              </div>
            </div>

            <div>
              <div className="space-y-5 lg:sticky lg:top-24">
                <div className="rounded-2xl border border-[#ded9ce] bg-white p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5d6662]">
                    <span className="font-medium text-[#14533c]">
                      {category?.name ?? 'Campus Listing'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Posted {formatRelativeDate(product.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.viewsCount} views</span>
                    {!isAvailable && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold capitalize text-amber-700">
                          {product.status}
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="mt-3 font-display-serif text-2xl font-medium leading-[1.15] tracking-[-0.025em] text-[#0e1a16] sm:text-[30px] [text-wrap:balance]">
                    {product.title}
                  </h1>

                  <div className="mt-5 flex flex-wrap items-baseline gap-3 border-b border-[#e8e3d9] pb-5">
                    {product.isFree || product.priceInr === 0 ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#a3e635] px-3.5 py-1 font-display text-lg font-bold text-[#07110d]">
                        <Gift className="h-4 w-4" />
                        FREE Giveaway
                      </span>
                    ) : (
                      <>
                        <span className="font-mono text-3xl font-medium tracking-tight text-[#0e1a16] tabular-nums">
                          {formatInr(product.priceInr)}
                        </span>
                        {product.originalPriceInr && (
                          <span className="font-mono text-sm text-[#7d8581] line-through tabular-nums">
                            {formatInr(product.originalPriceInr)}
                          </span>
                        )}
                        {savings && (
                          <span className="font-mono text-xs font-medium text-[#b87d3b] tabular-nums">
                            Save {savings}%
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#515b57]">
                    <span>
                      Condition:{' '}
                      <strong className="font-semibold text-[#101614]">
                        {product.condition}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {product.isFree
                        ? 'Free pickup'
                        : product.negotiable
                          ? 'Negotiable'
                          : 'Fixed price'}
                    </span>
                    {product.department && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#14533c]">
                          {product.department}
                        </span>
                      </>
                    )}
                    {product.semester && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#14533c]">
                          {formatSemester(product.semester as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8)}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#6a736f]">
                    {getConditionNote(product.condition)}
                  </p>

                  <div className="mt-6 space-y-2.5">
                    {isOwner ? (
                      <Link
                        to={`/dashboard/listings/${product.id}/edit`}
                        className="inline-flex h-11 w-full items-center justify-center rounded-md bg-[#0b1812] text-sm font-semibold text-white hover:bg-[#183327]"
                      >
                        Manage Your Listing
                      </Link>
                    ) : (
                      <>
                        <Button
                          size="lg"
                          className="hidden w-full lg:flex"
                          onClick={() => void handleMessageSeller()}
                          disabled={!isAvailable}
                        >
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                          <span>Message Seller on Santheza</span>
                        </Button>

                        <Button
                          variant="secondary"
                          size="md"
                          className="hidden w-full lg:flex"
                          onClick={handleOpenOffer}
                          disabled={!isAvailable}
                        >
                          <Handshake className="h-4 w-4" />
                          <span>
                            {product.isFree
                              ? 'Request Free Pickup'
                              : 'Make an Offer & Plan Handover'}
                          </span>
                        </Button>
                      </>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <Button
                        variant={saved ? 'secondary' : 'outline'}
                        size="md"
                        onClick={() =>
                          void toggleWishlist(product.id, product.title)
                        }
                        aria-pressed={saved}
                      >
                        <Heart
                          className="h-4 w-4"
                          fill={saved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span>{saved ? 'Saved' : 'Save Item'}</span>
                      </Button>

                      <Button
                        variant="outline"
                        size="md"
                        onClick={handleWhatsAppShare}
                      >
                        <Share2 className="h-4 w-4" />
                        <span>Share</span>
                      </Button>
                    </div>
                  </div>

                  <dl className="mt-6 space-y-4 border-t border-[#e8e3d9] pt-5 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#14533c]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs text-[#5d6662]">Campus pickup point</dt>
                        <dd className="font-medium text-[#101614]">
                          {product.pickupPoint}, GCEM
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarClock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#14533c]"
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-xs">
                          <dt className="text-[#5d6662]">Listing validity</dt>
                          <dd className="font-mono font-medium text-[#101614] tabular-nums">
                            {daysLeft > 0 ? `${daysLeft}d left` : 'Expired'}
                          </dd>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ebe7de]">
                          <div
                            className="h-full rounded-full bg-[#14533c]"
                            style={{width: `${validityPercent}%`}}
                          />
                        </div>
                        <p className="mt-1 text-[11px] text-[#6a736f]">
                          Active until {formatShortDate(product.expiresAt)}
                        </p>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-[#ded9ce] bg-[#faf8f4] p-6">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0e1a16] font-display-serif text-lg font-medium text-[#f4f1ea]">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="truncate font-display-serif text-lg font-medium text-[#0e1a16]">
                          {seller.name}
                        </h2>
                        {seller.ratingCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0b1812]">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {seller.ratingAvg.toFixed(1)} ({seller.ratingCount})
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-[#515b57]">
                        {seller.department || 'GCEM Student'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-[#ded9ce] pt-4 text-xs text-[#515b57]">
                    <p>
                      Member since {seller.memberSince} ·{' '}
                      <span className="tabular-nums">
                        {seller.completedSalesCount}
                      </span>{' '}
                      completed handovers
                    </p>
                    <Link
                      to={`/seller/${seller.id}`}
                      className="inline-flex items-center gap-1 pt-2 font-semibold text-[#14533c] hover:underline"
                    >
                      <span>View seller’s public profile & reviews →</span>
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-between px-1 text-xs text-[#5d6662]">
                  <Link
                    to="/explore"
                    className="inline-flex items-center gap-1 font-medium text-[#101614] hover:text-[#14533c] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back to listings</span>
                  </Link>
                  {!isOwner && (
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      className="inline-flex items-center gap-1.5 font-medium text-[#5d6662] hover:text-red-700 cursor-pointer"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Report listing</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-20 border-t border-[#ded9ce] pt-14">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display-serif text-2xl font-medium tracking-[-0.02em] text-[#0e1a16] sm:text-3xl">
                  More from <em className="font-normal italic">campus</em>
                </h2>
                <Link
                  to="/explore"
                  className="text-sm font-medium text-[#14533c] underline underline-offset-4 hover:text-[#0e1a16] whitespace-nowrap shrink-0"
                >
                  View all
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {!isOwner && (
        <div
          className={`fixed inset-x-0 z-30 border-t border-[#111111]/5 bg-white/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden ${
            isAuthenticated && !isAdmin && !isSuspended
              ? 'bottom-[env(safe-area-inset-bottom)]'
              : 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <div className="mx-auto flex max-w-lg gap-3">
            <Button
              size="lg"
              className="min-h-11 flex-1"
              onClick={() => void handleMessageSeller()}
              disabled={!isAvailable}
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Chat</span>
            </Button>
            <Button
              variant="secondary"
              size="lg"
              className="min-h-11 flex-1"
              onClick={handleOpenOffer}
              disabled={!isAvailable}
            >
              <Handshake className="h-4 w-4" aria-hidden="true" />
              <span>Make Offer</span>
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title={product.isFree ? 'Request Free Pickup' : 'Make an Offer'}
        description={product.title}
      >
        <form onSubmit={handleMakeOffer} className="space-y-4">
          {!product.isFree && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Your Offer (INR) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0b1812]"
              />
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Campus Pickup Spot
              </label>
              <input
                type="text"
                value={offerPickup}
                onChange={(e) => setOfferPickup(e.target.value)}
                placeholder="Central Library Portico"
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Suggested Time
              </label>
              <input
                type="text"
                value={offerTime}
                onChange={(e) => setOfferTime(e.target.value)}
                placeholder="e.g. Tomorrow 1:15 PM"
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
              Note to Seller (optional)
            </label>
            <textarea
              rows={3}
              value={offerMessage}
              onChange={(e) => setOfferMessage(e.target.value)}
              placeholder="Hi, I can inspect and pick this up on campus..."
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] p-3 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <p className="text-xs text-[#5b6e64]">
            Always inspect items in person at a public GCEM campus spot before
            paying via UPI or Cash.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOfferOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={offerSubmitting}>
              {offerSubmitting ? 'Sending...' : 'Send Offer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ReportListingModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        product={product}
      />
    </>
  );
}
