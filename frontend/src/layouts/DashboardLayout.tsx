import {useState} from 'react';
import {Link, NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  Compass,
  Handshake,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  User,
  X,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';

export function DashboardLayout() {
  const {user, logout} = useAuth();
  const {
    unreadMessagesCount,
    unreadNotificationsCount,
    wishlistIds,
    showToast,
  } = useMarketplace();
  const navigate = useNavigate();
  const {pathname} = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      to: '/explore',
      label: 'Browse Marketplace',
      icon: Compass,
      matchPrefix: ['/explore', '/category', '/product', '/seller'],
    },
    {to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true},
    {to: '/dashboard/listings', label: 'My Listings', icon: Package, end: true},
    {to: '/dashboard/listings/new', label: 'Create Listing', icon: PlusCircle},
    {
      to: '/dashboard/messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadMessagesCount,
    },
    {to: '/dashboard/payments', label: 'Offers & Handovers', icon: Handshake},
    {to: '/requests', label: 'Wanted Board', icon: ClipboardList},
    {
      to: '/wishlist',
      label: 'Saved Items',
      icon: Heart,
      badge: wishlistIds.length,
    },
    {
      to: '/dashboard/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    {to: '/dashboard/profile', label: 'Profile & Privacy', icon: User},
  ];

  const handleLogout = async () => {
    await logout();
    showToast('Signed out.');
    navigate('/', {replace: true});
  };

  const initials =
    user?.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? '')
      .join('') || 'S';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#07110d] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link
          to="/explore"
          className="font-display text-xl font-bold tracking-tight"
        >
          Santheza<span className="text-[#a3e635]">.</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#9db6a7] hover:bg-white/10 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#133023] font-display text-sm font-bold text-[#a3e635]">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name}
            </p>
            <p className="truncate text-[11px] text-[#9db6a7]">
              {user?.department ? `${user.department} · GCEM` : 'GCEM Student'}
            </p>
          </div>
        </div>
      </div>

      <nav
        aria-label="Authenticated navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({isActive}) => {
                const active =
                  isActive ||
                  Boolean(
                    item.matchPrefix?.some((prefix) =>
                      pathname.startsWith(prefix)
                    )
                  );
                return `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#a3e635] text-[#07110d]'
                    : 'text-[#b7cbbf] hover:bg-white/5 hover:text-white'
                }`;
              }}
            >
              {({isActive}) => {
                const active =
                  isActive ||
                  Boolean(
                    item.matchPrefix?.some((prefix) =>
                      pathname.startsWith(prefix)
                    )
                  );
                return (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          active
                            ? 'bg-[#07110d] text-[#a3e635]'
                            : 'bg-[#173628] text-[#a3e635]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                );
              }}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f5f1]">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0b1812]/10 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#0b1812]/12 p-2 text-[#0b1812] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="font-display text-sm font-bold text-[#0b1812] sm:text-base">
                Santheza Campus Marketplace
              </p>
              <p className="hidden text-xs text-[#5b6e64] sm:block">
                GCEM Bengaluru · Verified peers · Zero commission
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard/notifications"
              className="relative rounded-full border border-[#0b1812]/12 p-2 text-[#0b1812] transition hover:bg-[#f2f6ef]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0b1812] px-1 text-[10px] font-bold text-[#a3e635]">
                  {unreadNotificationsCount}
                </span>
              )}
            </Link>
            <Link
              to="/dashboard/listings/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#173024] sm:text-sm"
            >
              <PlusCircle className="h-4 w-4 text-[#a3e635]" />
              <span className="hidden sm:inline">List an Item</span>
              <span className="sm:hidden">Sell</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
