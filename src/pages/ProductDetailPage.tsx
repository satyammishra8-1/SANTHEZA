import {
  ArrowLeft,
  CalendarClock,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  SearchX,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {ContactSellerModal} from '@/src/components/marketplace/ContactSellerModal';
import {ImageGallery} from '@/src/components/marketplace/ImageGallery';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {ReportListingModal} from '@/src/components/marketplace/ReportListingModal';
import {Button} from '@/src/components/ui/Button';
import {Container} from '@/src/components/ui/Container';
import {EmptyState} from '@/src/components/ui/EmptyState';
import {LISTING_VALIDITY_DAYS} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {messagingService} from '@/src/services/messagingService';
import {isProductActive, productService} from '@/src/services/productService';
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
  const {user, isVerifiedStudent} = useAuth();
  const {isWishlisted, toggleWishlist, refreshAll, showToast} = useMarketplace();
  const [contactOpen, setContactOpen] = useState(false);
  const [contactInitialTab, setContactInitialTab] = useState<'enquiry' | 'whatsapp'>('enquiry');
  const [reportOpen, setReportOpen] = useState(false);

  const product = id ? productService.getProductById(id) : undefined;
  const seller = product ? productService.getSellerById(product.sellerId) : undefined;
  const category = product
    ? productService.getCategoryBySlug(product.categorySlug)
    : undefined;

  useDocumentTitle(product ? product.title : 'Listing Not Found');

  if (!product || !seller) {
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

  const saved = isWishlisted(product.id);
  const active = isProductActive(product);
  const daysLeft = getDaysUntilExpiry(product.expiresAt);
  const validityPercent = Math.max(
    0,
    Math.min(100, (daysLeft / LISTING_VALIDITY_DAYS) * 100)
  );
  const related = productService.getRelatedProducts(product, 3);
  const savings =
    product.originalPriceInr && product.originalPriceInr > product.priceInr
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

  function openContact(tab: 'enquiry' | 'whatsapp') {
    if (tab === 'enquiry' && user && isVerifiedStudent && product && product.sellerId !== user.id) {
      const conv = messagingService.getOrCreateConversation(product, user.id);
      refreshAll();
      navigate(`/dashboard/messages/${conv.id}`);
      return;
    }
    if (tab === 'enquiry' && !user) {
      showToast('Sign in as a verified student to chat directly, or send a quick enquiry.');
    }
    setContactInitialTab(tab);
    setContactOpen(true);
  }

  return (
    <>
      <section className="bg-[#f6f8f4] pb-24 pt-8 sm:pt-12 lg:pb-20">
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

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-7">
              <ImageGallery media={product.media} productTitle={product.title} />

              <div className="mt-10 rounded-2xl border border-[#ded9ce] bg-[#faf8f4] p-7 sm:p-8">
                <h2 className="font-display-serif text-2xl font-medium tracking-[-0.02em] text-[#0e1a16]">
                  About this item
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#434d49]">
                  {product.description}
                </p>

                {product.highlights.length > 0 && (
                  <div className="mt-7 border-t border-[#ded9ce] pt-6">
                    <h3 className="text-xs font-semibold tracking-wide text-[#5d6662]">
                      Key details
                    </h3>
                    <ul className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {product.highlights.map((line, index) => (
                        <li
                          key={line}
                          className="flex items-start gap-2.5 text-sm text-[#101614]"
                        >
                          <span className="font-mono text-xs text-[#b87d3b] pt-0.5 tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="space-y-5 lg:sticky lg:top-24">
                <div className="rounded-2xl border border-[#ded9ce] bg-white p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5d6662]">
                    <span className="font-medium text-[#14533c]">
                      {category?.name ?? 'Campus Listing'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Posted {formatRelativeDate(product.createdAt)}</span>
                    {!active && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-red-700">
                          {product.status === 'expired' || daysLeft <= 0
                            ? 'Expired'
                            : product.status}
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="mt-3 font-display-serif text-2xl font-medium leading-[1.15] tracking-[-0.025em] text-[#0e1a16] sm:text-[30px] [text-wrap:balance]">
                    {product.title}
                  </h1>

                  <div className="mt-6 flex flex-wrap items-baseline gap-3 border-b border-[#e8e3d9] pb-5">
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
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#515b57]">
                    <span>
                      Condition:{' '}
                      <strong className="font-semibold text-[#101614]">
                        {product.condition}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{product.negotiable ? 'Negotiable' : 'Fixed price'}</span>
                    {product.department && (
                      <>
                        <span aria-hidden="true">·</span>
                        <Link
                          to={`/explore?dept=${encodeURIComponent(product.department)}`}
                          className="font-medium text-[#14533c] hover:underline"
                        >
                          {product.department === 'Other'
                            ? 'All Depts'
                            : product.department}
                        </Link>
                      </>
                    )}
                    {product.semester && (
                      <>
                        <span aria-hidden="true">·</span>
                        <Link
                          to={`/explore?sem=${product.semester}`}
                          className="font-medium text-[#14533c] hover:underline"
                        >
                          {formatSemester(product.semester)}
                        </Link>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#6a736f]">
                    {getConditionNote(product.condition)}
                  </p>

                  <div className="mt-6 space-y-2.5">
                    <Button
                      size="lg"
                      className="w-full"
                      onClick={() => openContact('enquiry')}
                      disabled={!active}
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>Message Seller on Santheza</span>
                    </Button>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <Button
                        variant="outline"
                        size="md"
                        onClick={() => openContact('whatsapp')}
                        disabled={!active}
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </Button>

                      <Button
                        variant={saved ? 'secondary' : 'outline'}
                        size="md"
                        onClick={() => toggleWishlist(product.id, product.title)}
                        aria-pressed={saved}
                      >
                        <Heart
                          className="h-4 w-4"
                          fill={saved ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        <span>{saved ? 'Saved' : 'Save Item'}</span>
                      </Button>
                    </div>

                    {user && isVerifiedStudent && active && product.sellerId !== user.id && (
                      <Link
                        to={`/dashboard/payments?product=${encodeURIComponent(product.id)}`}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#14533c]/25 bg-[#eef5ec] px-4 text-xs font-semibold text-[#14533c] transition hover:bg-[#e1eedd]"
                      >
                        <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Coordinate Direct Payment (UPI / Cash)</span>
                      </Link>
                    )}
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
                      <Wallet
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#14533c]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs text-[#5d6662]">Direct payment</dt>
                        <dd className="font-medium text-[#101614]">
                          {product.preferredPayments.join(' or ')} · 0% platform fee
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
                          <dt className="text-[#5d6662]">30-day validity</dt>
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
                          {daysLeft > 0
                            ? `Active until ${formatShortDate(product.expiresAt)}`
                            : `Expired on ${formatShortDate(product.expiresAt)}`}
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
                        {seller.verificationStatus === 'verified' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#14533c] shrink-0">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-amber-800 shrink-0">
                            Pending
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-[#515b57]">
                        {seller.department} · {seller.year}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-[#ded9ce] pt-4 text-xs text-[#515b57]">
                    <p>
                      <span className="font-mono text-[#101614]">{seller.usnMasked}</span>{' '}
                      · Member since {seller.memberSince}
                    </p>
                    <p>
                      {seller.hostelOrArea} ·{' '}
                      <span className="tabular-nums">{seller.listingsSold}</span> past
                      campus sales
                    </p>
                    <p className="pt-1 font-medium text-[#101614]">{seller.responseNote}</p>
                    <Link
                      to={`/seller/${seller.id}`}
                      className="inline-flex items-center gap-1 pt-2 font-semibold text-[#14533c] hover:underline"
                    >
                      <span>View seller’s public profile →</span>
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
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#5d6662] hover:text-red-700 cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Report listing</span>
                  </button>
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
              <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#ded9ce] bg-[#faf8f4]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-lg font-medium text-[#0e1a16] tabular-nums">
              {formatInr(product.priceInr)}
            </p>
            <p className="truncate text-xs text-[#5d6662]">{product.condition}</p>
          </div>
          <Button
            size="md"
            onClick={() => openContact('enquiry')}
            disabled={!active}
          >
            Contact Seller
          </Button>
        </div>
      </div>

      <ContactSellerModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        product={product}
        seller={seller}
        initialTab={contactInitialTab}
      />

      <ReportListingModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        product={product}
      />
    </>
  );
}
