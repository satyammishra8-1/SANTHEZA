import {ArrowUpRight, Heart, ShieldCheck} from 'lucide-react';
import {Link} from 'react-router-dom';
import {ProductImage} from '@/src/components/ui/ProductImage';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {productService} from '@/src/services/productService';
import type {Product} from '@/src/types/marketplace';
import {formatInr, formatRelativeDate, formatSemester} from '@/src/utils/format';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'featured';
}

export function ProductCard({product}: ProductCardProps) {
  const {isWishlisted, toggleWishlist} = useMarketplace();
  const saved = isWishlisted(product.id);
  const category = productService.getCategoryBySlug(product.categorySlug);
  const seller = productService.getSellerById(product.sellerId);
  const primaryMedia = product.media[0];
  const savings =
    product.originalPriceInr && product.originalPriceInr > product.priceInr
      ? Math.round(
          ((product.originalPriceInr - product.priceInr) /
            product.originalPriceInr) *
            100
        )
      : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e2e7e0] bg-white transition-all duration-250 ease-out hover:-translate-y-1 hover:border-[#b7cbbd] hover:shadow-[0_20px_42px_-24px_rgba(7,17,13,0.28)]">
      <div className="relative overflow-hidden bg-[#eef1ec]">
        <Link
          to={`/product/${product.id}`}
          className="block aspect-[4/3] w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14533c]"
        >
          <ProductImage
            media={primaryMedia}
            className="h-full w-full"
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.title)}
          aria-label={
            saved
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          aria-pressed={saved}
          className={`absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14533c] cursor-pointer ${
            saved
              ? 'border-[#07110d] bg-[#07110d] text-[#a3e635] shadow-sm'
              : 'border-white/80 bg-white/92 text-[#07110d] hover:bg-white'
          }`}
        >
          <Heart
            className="h-4 w-4"
            fill={saved ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        <Link
          to={`/product/${product.id}`}
          aria-hidden="true"
          tabIndex={-1}
          className="pointer-events-none absolute inset-x-3.5 bottom-3.5 hidden items-center justify-between rounded-xl bg-[#07110d]/92 px-3.5 py-2 text-xs font-semibold text-white opacity-0 translate-y-2 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 md:flex"
        >
          <span>Inspect listing</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#a3e635]" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#59665f]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate font-medium text-[#14533c]">
              {category?.shortName ?? 'Listing'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{product.condition}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {formatRelativeDate(product.createdAt)}
            </span>
          </div>

          {seller?.verificationStatus === 'verified' && (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14533c] shrink-0"
              title="Verified GCEM student seller"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Verified</span>
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-2 line-clamp-2 font-display-sans text-[16px] font-semibold leading-snug tracking-[-0.015em] text-[#07110d] transition-colors group-hover:text-[#14533c] focus-visible:outline-none focus-visible:underline"
        >
          {product.title}
        </Link>

        {(product.department || product.semester) && (
          <p className="mt-1.5 text-[11px] font-medium text-[#3b5748]">
            {[
              product.department === 'Other' ? 'All Depts' : product.department,
              product.semester ? formatSemester(product.semester) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        <div className="mt-auto flex items-baseline justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-semibold tracking-tight text-[#07110d] tabular-nums">
              {formatInr(product.priceInr)}
            </span>
            {product.originalPriceInr && (
              <span className="font-mono text-xs text-[#7c8781] line-through tabular-nums">
                {formatInr(product.originalPriceInr)}
              </span>
            )}
          </div>

          {savings && (
            <span className="font-mono text-[11px] font-semibold text-[#14533c] tabular-nums whitespace-nowrap">
              -{savings}%
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
