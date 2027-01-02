import {Heart, MapPin} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import type {ApiListing} from '@/src/types/api';
import {formatInr} from '@/src/utils/format';

interface ProductCardProps {
  product: ApiListing;
}

export function ProductCard({product}: ProductCardProps) {
  const {categories, isWishlisted, toggleWishlist} = useMarketplace();
  const saved = isWishlisted(product.id);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const primaryImage = product.images?.[0]?.url;

  return (
    <article className="premium-card group flex min-w-0 flex-col overflow-hidden">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f0f0eb]">
        <Link
          to={`/product/${product.id}`}
          className="block h-full w-full focus-visible:outline-none"
        >
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#f0f0eb] to-[#e6e5de] px-4 text-center">
              <span className="font-display text-sm font-semibold text-[#0c3b2e]">
                {category?.shortName ?? 'Campus Item'}
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => void toggleWishlist(product.id, product.title)}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={saved}
          className={`glass-bar absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-[#111111] transition cursor-pointer ${
            saved
              ? 'text-[#0c3b2e]'
              : 'hover:bg-white'
          }`}
        >
          <Heart className="h-5 w-5" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <Link
          to={`/product/${product.id}`}
          className="truncate font-sans text-sm font-medium leading-5 text-[#111111] transition-colors group-hover:text-[#0c3b2e] sm:text-base"
        >
          {product.title}
        </Link>

        <div className="mt-1.5 flex min-w-0 items-baseline gap-2">
          <span className="truncate font-display text-lg font-bold tracking-tight text-[#111111] tabular-nums">
            {product.isFree || product.priceInr === 0
              ? 'FREE'
              : formatInr(product.priceInr)}
          </span>
          {product.originalPriceInr &&
            product.originalPriceInr > product.priceInr && (
              <span className="truncate font-mono text-xs text-[#68686e] line-through tabular-nums">
                {formatInr(product.originalPriceInr)}
              </span>
            )}
        </div>

        <div className="mt-1.5 flex min-w-0 items-center gap-1 text-[11px] text-[#68686e]">
          <MapPin className="h-3 w-3 shrink-0 text-[#0c3b2e]" aria-hidden="true" />
          <span className="truncate">
            {product.pickupPoint} · {product.condition}
          </span>
        </div>
      </div>
    </article>
  );
}
