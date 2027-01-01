import {ArrowRight, Heart} from 'lucide-react';
import {Link} from 'react-router-dom';
import {MarketplaceSubnav} from '@/src/components/marketplace/MarketplaceSubnav';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Container} from '@/src/components/ui/Container';
import {EmptyState} from '@/src/components/ui/EmptyState';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function WishlistPage() {
  useDocumentTitle('Saved Items — Santheza');
  const {isAuthenticated} = useAuth();
  const {wishlistProducts} = useMarketplace();

  return (
    <>
      <MarketplaceSubnav />
      <section className="bg-[#f6f8f4] py-10 sm:py-12">
      <Container>
        <div className="mb-10 flex flex-col gap-3 border-b border-[#ded9ce] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className="font-display-serif font-medium tracking-[-0.03em] text-[#0e1a16]"
              style={{fontSize: 'clamp(2.1rem, 3.8vw, 3.2rem)', lineHeight: 1.08}}
            >
              Saved <em className="font-normal italic text-[#14533c]">wishlist</em>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#515b57] sm:text-base">
              Items you bookmarked across GCEM campus listings, synced to your
              Santheza account.
            </p>
          </div>
          {wishlistProducts.length > 0 && (
            <p className="font-mono text-sm text-[#515b57] tabular-nums">
              {wishlistProducts.length}{' '}
              {wishlistProducts.length === 1 ? 'saved item' : 'saved items'}
            </p>
          )}
        </div>

        {!isAuthenticated ? (
          <EmptyState
            icon={Heart}
            title="Sign in to view your saved items"
            description="Your wishlist is saved to your Santheza account so you can access it from any device."
            action={
              <Link
                to="/login"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0e1a16] px-5 text-sm font-medium text-[#f4f1ea] transition-colors hover:bg-[#14533c]"
              >
                <span>Sign in</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        ) : wishlistProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any campus listing to keep track of textbooks, calculators, electronics, or cycles you want to inspect later."
            action={
              <Link
                to="/explore"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#0e1a16] px-5 text-sm font-medium text-[#f4f1ea] transition-colors hover:bg-[#14533c]"
              >
                <span>Explore marketplace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        )}
      </Container>
    </section>
    </>
  );
}
