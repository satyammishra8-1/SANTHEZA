import {useState} from 'react';
import {Link, NavLink, Outlet, useNavigate} from 'react-router-dom';
import {
  Bell,
  Clock,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  ShieldCheck,
  Store,
  User,
  X,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';

export function DashboardLayout() {
  const {user, logout, isVerifiedStudent} = useAuth();
  const {unreadMessagesCount, unreadNotificationsCount, wishlistIds, showToast} =
    useMarketplace();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true},
    {to: '/dashboard/listings', label: 'My Listings', icon: Package},
    {to: '/dashboard/listings/new', label: 'Create Listing', icon: PlusCircle},
    {
      to: '/dashboard/messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadMessagesCount,
    },
    {to: '/dashboard/payments', label: 'Payments', icon: CreditCard},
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
    {to: '/dashboard/profile', label: 'Profile', icon: User},
  ];

  const handleLogout = () => {
    logout();
    showToast('Signed out.');
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#07110d] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">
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
            {user?.name
              .split(' ')
              .slice(0, 2)
              .map((n) => n[0])
              .join('') || 'S'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name}
            </p>
            <p className="truncate font-mono text-[11px] text-[#9db6a7]">
              {user?.usn}
            </p>
          </div>
        </div>
        <div className="mt-3">
          {isVerifiedStudent ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#a3e635]/15 px-2.5 py-1 text-[11px] font-medium text-[#b5ee55]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Student
            </span>
          ) : (
            <Link
              to="/verify-email"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-400/25"
            >
              <Clock className="h-3.5 w-3.5" />
              {user?.verificationStatus === 'rejected'
                ? 'Verification Rejected'
                : 'Verification Pending'}
            </Link>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({isActive}) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#a3e635] text-[#07110d]'
                    : 'text-[#b7cbbf] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {({isActive}) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        isActive
                          ? 'bg-[#07110d] text-[#a3e635]'
                          : 'bg-[#173628] text-[#a3e635]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        <Link
          to="/explore"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#b7cbbf] transition hover:bg-white/5 hover:text-white"
        >
          <Store className="h-4 w-4" />
          Browse Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f7f2]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0b1812]/10 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#0b1812]/12 p-2 text-[#0b1812] lg:hidden"
              aria-label="Open dashboard navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="font-display text-sm font-bold text-[#0b1812] sm:text-base">
                Student Workspace
              </p>
              <p className="hidden text-xs text-[#5b6e64] sm:block">
                GCEM Campus Marketplace · Buy & Sell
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
