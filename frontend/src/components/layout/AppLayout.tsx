import {AnimatePresence, motion} from 'motion/react';
import {
  ClipboardList,
  Compass,
  MessageSquare,
  PlusCircle,
  User,
} from 'lucide-react';
import type {ReactNode} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {Footer} from '@/src/components/layout/Footer';
import {Header} from '@/src/components/layout/Header';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({children}: AppLayoutProps) {
  const {pathname} = useLocation();
  const {user, isAdmin} = useAuth();
  const {unreadMessagesCount} = useMarketplace();
  const isHome = pathname === '/';

  return (
    <div
      className={`flex min-h-screen flex-col ${
        isHome ? 'bg-[#07110d] text-white' : 'bg-[#f6f8f4] text-[#0d1712]'
      }`}
    >
      <Header />
      <main className="flex-1">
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

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#0b1812]/10 bg-white/95 px-1 py-1.5 backdrop-blur-md md:hidden"
      >
        <Link
          to="/explore"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
            pathname === '/explore' ? 'text-[#14533c]' : 'text-[#5b6e64]'
          }`}
        >
          <Compass className="h-5 w-5" />
          <span>Explore</span>
        </Link>
        <Link
          to="/requests"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
            pathname === '/requests' ? 'text-[#14533c]' : 'text-[#5b6e64]'
          }`}
        >
          <ClipboardList className="h-5 w-5" />
          <span>Wanted</span>
        </Link>
        <Link
          to={user ? '/dashboard/listings/new' : '/login'}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-bold text-[#0b1812]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a3e635] text-[#07110d]">
            <PlusCircle className="h-4 w-4" />
          </span>
          <span>Sell</span>
        </Link>
        <Link
          to={user ? '/dashboard/messages' : '/login'}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold text-[#5b6e64]"
        >
          <MessageSquare className="h-5 w-5" />
          {unreadMessagesCount > 0 && (
            <span className="absolute right-3 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0b1812] px-1 text-[9px] font-bold text-[#a3e635]">
              {unreadMessagesCount}
            </span>
          )}
          <span>Chat</span>
        </Link>
        <Link
          to={user ? (isAdmin ? '/admin' : '/dashboard') : '/login'}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold text-[#5b6e64]"
        >
          <User className="h-5 w-5" />
          <span>{user ? 'Account' : 'Sign in'}</span>
        </Link>
      </nav>
    </div>
  );
}
