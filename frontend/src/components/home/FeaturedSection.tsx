import {ArrowRight} from 'lucide-react';
import {motion} from 'motion/react';
import {Link} from 'react-router-dom';
import {ProductCard} from '@/src/components/marketplace/ProductCard';
import {Container} from '@/src/components/ui/Container';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {productService} from '@/src/services/productService';

export function FeaturedSection() {
  const {catalogVersion} = useMarketplace();
  void catalogVersion;

  const trending = [...productService.getActiveProducts()]
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .slice(0, 6);

  return (
    <section className="bg-[#f6f8f4] py-20 text-[#0d1712] sm:py-24">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#14533c]">
              Popular across GCEM
            </p>
            <h2 className="mt-2 font-display-sans text-3xl font-bold tracking-[-0.03em] text-[#07110d] sm:text-4xl [text-wrap:balance]">
              Trending on Campus
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#4e5b54] sm:text-base">
              Most-viewed active listings from fellow students, ready for inspection
              and direct pickup around campus.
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

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {trending.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{opacity: 0, y: 18}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.15}}
              transition={{
                duration: 0.45,
                delay: (index % 3) * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
