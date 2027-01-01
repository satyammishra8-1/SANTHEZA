import {
  ArrowRight,
  Handshake,
  Leaf,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import {motion} from 'motion/react';
import {Link} from 'react-router-dom';
import {CampusDeskScene} from '@/src/components/three/CampusDeskScene';
import {Container} from '@/src/components/ui/Container';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {productService} from '@/src/services/productService';
import {formatInr} from '@/src/utils/format';

export function HeroSection() {
  const {openListItemModal, catalogVersion} = useMarketplace();
  void catalogVersion;

  const activeProducts = productService.getActiveProducts();
  const activeCount = activeProducts.length;
  const lowestPrice =
    activeProducts.length > 0
      ? Math.min(...activeProducts.map((p) => p.priceInr))
      : 0;

  return (
    <section className="relative overflow-hidden hero-atmosphere text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[560px] rounded-full bg-[#1a5c3d]/25 blur-[110px]"
      />

      <Container className="relative py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: Copy & CTAs */}
          <motion.div
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/30 bg-[#a3e635]/10 px-3.5 py-1.5 text-xs font-medium text-[#d9f99d]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#a3e635]" aria-hidden="true" />
              <span>GCEM Exclusive</span>
            </span>

            <h1
              className="mt-6 font-display-sans font-bold tracking-[-0.038em] text-white [text-wrap:balance]"
              style={{fontSize: 'clamp(2.65rem, 5.2vw, 4.65rem)', lineHeight: 1.03}}
            >
              Buy, Sell, Swap Within{' '}
              <span className="text-[#a3e635]">Your Campus</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#b4c6bc] sm:text-[17px]">
              Santheza is the private second-hand marketplace for students of Gopalan
              College of Engineering and Management, Bengaluru. Find textbooks,
              electronics, hostel gear, and cycles with zero commission.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/explore"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-6 py-3 text-sm font-semibold text-[#07110d] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#bef264] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07110d]"
              >
                <span>Explore Marketplace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={openListItemModal}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 hover:border-white/35 hover:bg-white/[0.11] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635]"
              >
                <Plus className="h-4 w-4 text-[#a3e635]" aria-hidden="true" />
                <span>List an Item</span>
              </button>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-7 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm text-[#d4e0d9]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#a3e635]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">Verified Students</span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-[#d4e0d9]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#a3e635]">
                  <Handshake className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">Direct &amp; Simple</span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-[#d4e0d9]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#a3e635]">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">Sustainable</span>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: 3D Floating Platform + Perimeter Info Badges */}
          <motion.div
            initial={{opacity: 0, scale: 0.96}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto w-full max-w-[640px]">
              <CampusDeskScene />

              {/* Perimeter Info Badge: Top Left (solid-tinted, zero backdrop-blur over WebGL) */}
              <motion.div
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, delay: 0.3}}
                className="pointer-events-none hidden sm:flex absolute top-6 left-2 flex-col rounded-xl border border-[#a3e635]/25 bg-[#091812]/92 px-3.5 py-2.5 shadow-lg shadow-black/40"
              >
                <span className="text-[11px] font-medium text-[#9fb3a8]">
                  Active on campus
                </span>
                <span className="font-mono text-base font-semibold text-white tabular-nums">
                  {activeCount} listings
                </span>
              </motion.div>

              {/* Perimeter Info Badge: Top Right */}
              <motion.div
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, delay: 0.42}}
                className="pointer-events-none hidden sm:flex absolute top-14 right-2 flex-col rounded-xl border border-white/14 bg-[#091812]/92 px-3.5 py-2.5 shadow-lg shadow-black/40"
              >
                <span className="text-[11px] font-medium text-[#9fb3a8]">
                  Starting from
                </span>
                <span className="font-mono text-base font-semibold text-[#a3e635] tabular-nums">
                  {formatInr(lowestPrice)}
                </span>
              </motion.div>

              {/* Perimeter Info Badge: Bottom Left */}
              <motion.div
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, delay: 0.52}}
                className="pointer-events-none hidden sm:flex absolute bottom-8 left-4 items-center gap-2 rounded-xl border border-white/14 bg-[#091812]/92 px-3.5 py-2 shadow-lg shadow-black/40"
              >
                <span className="text-xs font-medium text-[#e4ece8]">
                  0% Commission · Direct UPI / Cash
                </span>
              </motion.div>
            </div>
            <p className="mt-1 text-center text-xs text-[#7f968a]">
              Drag to rotate · Laptop, books, headphones, controller &amp; desk lamp
            </p>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
