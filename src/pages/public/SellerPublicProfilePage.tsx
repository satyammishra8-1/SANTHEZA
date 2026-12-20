import {useMemo} from 'react';
import {Link, useParams} from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import {Container} from '@/src/components/ui/Container';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {productService} from '@/src/services/productService';

export function SellerPublicProfilePage() {
  const {id} = useParams();
  const {catalogVersion} = useMarketplace();

  const {seller, activeListings} = useMemo(() => {
    void catalogVersion;
    if (!id) return {seller: undefined, activeListings: []};
    const foundSeller = productService.getSellerById(id);
    const items = productService
      .getActiveProducts()
      .filter((item) => item.sellerId === id);
    return {seller: foundSeller, activeListings: items};
  }, [id, catalogVersion]);

  useDocumentTitle(
    seller ? `${seller.name} — Santheza Seller` : 'Seller Profile — Santheza'
  );

  if (!seller) {
    return (
      <div className="bg-[#f6f8f4] py-24">
        <Container className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#0b1812]">
            Seller not found
          </h1>
          <p className="mt-2 text-sm text-[#5b6e64]">
            This campus profile could not be located.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Back to Marketplace
          </Link>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8f4] pb-20 pt-10">
      <Container>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4c5e54] hover:text-[#0b1812]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        {/* Seller Hero Card */}
        <div className="mt-6 overflow-hidden rounded-3xl bg-[#07110d] p-6 text-white sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#a3e635] font-display text-2xl font-bold text-[#07110d]">
                {seller.name
                  .split(' ')
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('')}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold sm:text-3xl">
                    {seller.name}
                  </h1>
                  {seller.verificationStatus === 'verified' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#a3e635]/15 px-2.5 py-0.5 text-xs font-semibold text-[#b5ee55]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified GCEM Student
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-[#a6bbb0]">
                  {seller.department} · {seller.year} ·{' '}
                  <span className="font-mono text-xs">{seller.usnMasked}</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#8ea799]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#a3e635]" />
                    {seller.hostelOrArea}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#a3e635]" />
                    Member since {seller.memberSince}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShoppingBag className="h-3.5 w-3.5 text-[#a3e635]" />
                    {seller.listingsSold} items sold
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-center">
              <p className="font-display text-2xl font-bold text-[#a3e635]">
                {activeListings.length}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#b4c8bc]">
                Active Listings
              </p>
            </div>
          </div>

          {seller.responseNote && (
            <p className="mt-5 border-t border-white/10 pt-4 text-xs text-[#b4c8bc]">
              Seller note: {seller.responseNote}
            </p>
          )}
        </div>

        {/* Active Listings */}
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[#0b1812]">
            Active Listings by {seller.name.split(' ')[0]}
          </h2>
          {activeListings.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-12 text-center text-sm text-[#5b6e64]">
              No active listings from this seller right now.
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {activeListings.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
