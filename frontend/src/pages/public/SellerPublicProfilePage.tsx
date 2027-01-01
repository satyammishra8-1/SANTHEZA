import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Container} from '@/src/components/ui/Container';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {apiRequest} from '@/src/services/apiClient';
import type {ApiListing, ApiPublicSeller} from '@/src/types/api';
import {formatRelativeDate, formatSemester} from '@/src/utils/format';

interface PublicReview {
  id: string;
  rating: number;
  tags: string[];
  comment?: string;
  role: string;
  reviewerName: string;
  createdAt: string;
}

export function SellerPublicProfilePage() {
  const {id} = useParams();
  const [seller, setSeller] = useState<ApiPublicSeller | null>(null);
  const [listings, setListings] = useState<ApiListing[]>([]);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<{
      seller: ApiPublicSeller;
      listings: ApiListing[];
      reviews: PublicReview[];
    }>(`/api/auth/users/${id}/public`)
      .then((res) => {
        setSeller(res.seller);
        setListings(res.listings);
        setReviews(res.reviews);
      })
      .catch(() => setSeller(null))
      .finally(() => setLoading(false));
  }, [id]);

  useDocumentTitle(
    seller ? `${seller.name} — Santheza Profile` : 'Seller Profile — Santheza'
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f6f8f4]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="bg-[#f6f8f4] py-24">
        <Container className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#0b1812]">
            Profile not found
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
                <h1 className="font-display text-2xl font-bold sm:text-3xl">
                  {seller.name}
                </h1>
                <p className="mt-1 text-sm text-[#a6bbb0]">
                  {seller.department || 'GCEM Student'}
                  {seller.semester
                    ? ` · ${formatSemester(seller.semester as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8)}`
                    : ''}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#8ea799]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#a3e635]" />
                    {seller.hostelOrArea || 'GCEM Campus'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#a3e635]" />
                    Joined {seller.memberSince}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShoppingBag className="h-3.5 w-3.5 text-[#a3e635]" />
                    {seller.completedSalesCount} completed handovers
                  </span>
                  {seller.ratingCount > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#a3e635]">
                      <Star className="h-3.5 w-3.5 fill-[#a3e635]" />
                      {seller.ratingAvg.toFixed(1)} ({seller.ratingCount})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-center">
              <p className="font-display text-2xl font-bold text-[#a3e635]">
                {listings.length}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#b4c8bc]">
                Active Listings
              </p>
            </div>
          </div>

          {seller.bio && (
            <p className="mt-5 border-t border-white/10 pt-4 text-xs text-[#b4c8bc]">
              {seller.bio}
            </p>
          )}
        </div>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[#0b1812]">
            Active Listings by {seller.name.split(' ')[0]}
          </h2>
          {listings.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-12 text-center text-sm text-[#5b6e64]">
              No active listings from this seller right now.
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-[#0b1812]">
            Campus Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-10 text-center text-sm text-[#5b6e64]">
              No reviews yet. Reviews appear after completed campus handovers.
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#e2e7e0] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0b1812]">
                      {rev.reviewerName}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}/5
                    </span>
                  </div>
                  {rev.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {rev.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-full bg-[#eef4ea] px-2.5 py-0.5 text-[11px] font-medium text-[#184430]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {rev.comment && (
                    <p className="mt-2 text-xs leading-relaxed text-[#4a5d53]">
                      {rev.comment}
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-[#73867c]">
                    {formatRelativeDate(rev.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
