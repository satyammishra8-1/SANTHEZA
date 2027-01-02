import {Compass, House, MessageSquare, Plus, User} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';

export function MobileBottomNav() {
  const {pathname} = useLocation();
  const {user, isAdmin} = useAuth();
  const {unreadMessagesCount} = useMarketplace();

  const links = [
    {to: '/', label: 'Home', icon: House, active: pathname === '/'},
    {
      to: '/explore',
      label: 'Explore',
      icon: Compass,
      active: pathname === '/explore' || pathname.startsWith('/category/'),
    },
    {
      to: user ? (isAdmin ? '/admin' : '/dashboard/listings/new') : '/login',
      label: 'Sell',
      icon: Plus,
      active: false,
      raised: true,
    },
    {
      to: user ? '/dashboard/messages' : '/login',
      label: 'Chat',
      icon: MessageSquare,
      active: pathname.startsWith('/dashboard/messages'),
      badge: unreadMessagesCount,
    },
    {
      to: user ? (isAdmin ? '/admin' : '/dashboard/profile') : '/login',
      label: 'Profile',
      icon: User,
      active:
        pathname.startsWith('/dashboard/profile') ||
        (isAdmin && pathname.startsWith('/admin')),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="glass-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-center px-1 pt-1 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {links.map(({to, label, icon: Icon, active, raised, badge}) => (
        <Link
          key={label}
          to={to}
          aria-current={active ? 'page' : undefined}
          className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            active ? 'text-[#0c3b2e]' : 'text-[#68686e]'
          }`}
        >
          <span
            className={
              raised
                ? 'flex h-11 w-11 -translate-y-2 items-center justify-center rounded-full bg-[#0c3b2e] text-white shadow-lg shadow-[#0c3b2e]/25'
                : 'relative flex h-6 items-center justify-center'
            }
          >
            <Icon className={raised ? 'h-5 w-5' : 'h-5 w-5'} aria-hidden="true" />
            {typeof badge === 'number' && badge > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0c3b2e] px-1 text-[9px] font-bold text-white">
                {badge}
              </span>
            )}
          </span>
          <span className={raised ? '-mt-2' : undefined}>
            {raised ? '+ Sell' : label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
