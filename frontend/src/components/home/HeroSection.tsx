import {
  ArrowRight,
  ClipboardList,
  Gift,
  Handshake,
  Leaf,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import {motion} from 'motion/react';
import {lazy, Suspense, useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {useAuth} from '@/src/context/AuthContext';

const CampusDeskScene = lazy(() =>
  import('@/src/components/three/CampusDeskScene').then((m) => ({
    default: m.CampusDeskScene,
  }))
);

export function HeroSection() {
  const {user} = useAuth();
  const navigate = useNavigate();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleSellClick = () => {
    if (!user) {
      navigate('/login', {state: {from: '/dashboard/listings/new'}});
      return;
    }
    navigate('/dashboard/listings/new');
  };

  return (
    <section className="relative overflow-hidden hero-atmosphere text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[560px] rounded-full bg-[#1a5c3d]/25 blur-[110px]"
      />

      <Container className="relative py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <motion.div
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/30 bg-[#a3e635]/10 px-3.5 py-1.5 text-xs font-medium text-[#d9f99d]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#a3e635]" aria-hidden="true" />
              <span>GCEM Bengaluru · Campus Exclusive</span>
            </span>

            <h1
              className="mt-6 font-display-sans font-bold tracking-[-0.038em] text-white [text-wrap:balance]"
              style={{fontSize: 'clamp(2.5rem, 5.1vw, 4.5rem)', lineHeight: 1.03}}
            >
              Buy, Sell, Swap Within{' '}
              <span className="text-[#a3e635]">Your Campus</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#b4c6bc] sm:text-[17px]">
              Santheza is the peer-to-peer marketplace for students of Gopalan
              College of Engineering and Management. Find textbooks, calculators,
              electronics, hostel gear, and free giveaways—zero commission.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-6 py-3 text-sm font-semibold text-[#07110d] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#bef264] active:scale-[0.98]"
              >
                <span>Explore Marketplace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleSellClick}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 hover:border-white/35 hover:bg-white/[0.11] active:scale-[0.98] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#a3e635]" aria-hidden="true" />
                <span>List an Item</span>
              </button>

              <Link
                to="/requests"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3 text-sm font-medium text-[#d4e0d9] whitespace-nowrap shrink-0 transition hover:bg-white/[0.08]"
              >
                <ClipboardList className="h-4 w-4 text-[#a3e635]" />
                <span>Wanted Board</span>
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-7 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm text-[#d4e0d9]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#a3e635]">
                  <Handshake className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">Campus Handovers</span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-[#d4e0d9]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#a3e635]">
                  <Gift className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">Free Giveaways</span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-[#d4e0d9]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#a3e635]">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-medium">0% Commission</span>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            {isDesktop ? (
              <Suspense
                fallback={
                  <div className="aspect-[4/3] w-full animate-pulse rounded-2xl border border-white/10 bg-[#0b1c15]" />
                }
              >
                <CampusDeskScene />
              </Suspense>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b1c15]">
                <img
                  src="/src/assets/images/santheza_hero_campus_1797746046631.jpg"
                  alt="GCEM student study essentials"
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
