import {ArrowRight} from 'lucide-react';
import {motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Container} from '@/src/components/ui/Container';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {apiRequest} from '@/src/services/apiClient';
import type {ApiListing} from '@/src/types/api';

export function FeaturedSection() {
  const {catalogVersion} = useMarketplace();
  const [trending, setTrending] = useState<ApiListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest<{items: ApiListing[]}>('/api/listings?sort=popular&limit=6')
      .then((res) => setTrending(res.items))
      .catch(() => setTrending([]))
      .finally(() => setLoading(false));
  }, [catalogVersion]);

  return (
    <section className="bg-[#f6f5f1] py-20 text-[#111111] sm:py-24">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#14533c]">
              Live on GCEM
            </p>
            <h2 className="mt-2 font-display-sans text-3xl font-bold tracking-[-0.03em] text-[#07110d] sm:text-4xl [text-wrap:balance]">
              Trending on Campus
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#4e5b54] sm:text-base">
              Active listings from fellow students, ready for inspection and
              direct campus pickup.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#d2d9d0] bg-white px-4 text-sm font-semibold text-[#07110d] whitespace-nowrap shrink-0 transition-colors hover:border-[#14533c] hover:text-[#14533c]"
          >
            <span>Explore all</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-[#e2e7e0] bg-white"
              />
            ))}
          </div>
        ) : trending.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#cfd8cc] bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#0b1812]">
              No listings posted yet
            </p>
            <p className="mt-1 text-sm text-[#5b6e64]">
              Be the first GCEM student to list a textbook, calculator, or
              hostel item.
            </p>
            <Link
              to="/dashboard/listings/new"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white"
            >
              List an Item
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {trending.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{opacity: 0, y: 18}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{
                  duration: 0.45,
                  delay: (index % 4) * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
