import {AnimatePresence, motion} from 'motion/react';
import type {ReactNode} from 'react';
import {useLocation} from 'react-router-dom';
import {Footer} from '@/src/components/layout/Footer';
import {Header} from '@/src/components/layout/Header';
import {MobileBottomNav} from '@/src/components/layout/MobileBottomNav';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({children}: AppLayoutProps) {
  const {pathname} = useLocation();
  const isHome = pathname === '/';

  return (
    <div
      className={`flex min-h-screen flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0 ${
        isHome ? 'bg-[#07110d] text-white' : 'bg-[#f6f5f1] text-[#111111]'
      }`}
    >
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{opacity: 0, y: 6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -4}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
