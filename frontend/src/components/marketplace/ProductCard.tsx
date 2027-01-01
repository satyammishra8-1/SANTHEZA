import {Gift, Heart, MapPin, Star} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import type {ApiListing} from '@/src/types/api';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

interface ProductCardProps {
  product: ApiListing;
}

export function ProductCard({product}: ProductCardProps) {
  const {categories, isWishlisted, toggleWishlist} = useMarketplace();
  const saved = isWishlisted(product.id);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const primaryImage = product.images?.[0]?.url;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e2e7e0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b7cbbd] hover:shadow-lg hover:shadow-black/[0.04]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#eef3ec]">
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
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e7efe4] to-[#d6e4d2] px-4 text-center">
              <span className="font-display text-sm font-semibold text-[#234d39]">
                {category?.shortName ?? 'Campus Item'}
              </span>
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.isFree || product.priceInr === 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#a3e635] px-2.5 py-1 text-[11px] font-bold text-[#07110d] shadow-xs">
              <Gift className="h-3 w-3" />
              Free Giveaway
            </span>
          ) : null}
          {product.status === 'reserved' && (
            <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-[#07110d]">
              Reserved
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => void toggleWishlist(product.id, product.title)}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={saved}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
            saved
              ? 'border-[#0b1812] bg-[#0b1812] text-[#a3e635]'
              : 'border-white/70 bg-white/90 text-[#0b1812] hover:bg-white'
          }`}
        >
          <Heart className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5c6d63]">
          <span className="truncate font-medium text-[#14533c]">
            {category?.shortName ?? 'Campus'}
          </span>
          <span className="shrink-0">{product.condition}</span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-1.5 line-clamp-2 font-display text-base font-bold leading-snug text-[#0b1812] transition-colors group-hover:text-[#14533c]"
        >
          {product.title}
        </Link>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-lg font-bold text-[#0b1812] tabular-nums">
            {product.isFree || product.priceInr === 0
              ? 'FREE'
              : formatInr(product.priceInr)}
          </span>
          {product.originalPriceInr &&
            product.originalPriceInr > product.priceInr && (
              <span className="font-mono text-xs text-[#7d8c84] line-through tabular-nums">
                {formatInr(product.originalPriceInr)}
              </span>
            )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#eef2ec] pt-3 text-[11px] text-[#5c6d63]">
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-[#14533c]" />
            <span className="truncate">{product.pickupPoint}</span>
          </span>
          {product.seller && product.seller.ratingCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#0b1812]">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.seller.ratingAvg.toFixed(1)}
            </span>
          ) : (
            <span className="shrink-0">{formatRelativeDate(product.createdAt)}</span>
          )}
        </div>
      </div>
    </article>
  );
}
