import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {BRAND_INFO} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {apiRequest} from '@/src/services/apiClient';
import type {ApiNotification} from '@/src/types/api';
import {formatRelativeDate} from '@/src/utils/format';

export function Header() {
  const {pathname, hash} = useLocation();
  const navigate = useNavigate();
  const {user, isAdmin, logout} = useAuth();
  const {
    categories,
    wishlistIds,
    catalogVersion,
    unreadNotificationsCount,
    refreshAll,
    showToast,
  } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const [mobileQuery, setMobileQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!user || isAdmin) {
      setNotifications([]);
      return;
    }
    apiRequest<{items: ApiNotification[]}>('/api/notifications')
      .then((res) => setNotifications(res.items.slice(0, 5)))
      .catch(() => {});
  }, [user, isAdmin, catalogVersion]);

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
    setNotifOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 12);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!categoriesOpen && !notifOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setCategoriesOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCategoriesOpen(false);
        setNotifOpen(false);
      }
    }
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [categoriesOpen, notifOpen]);

  const exploreActive = pathname === '/explore';
  const requestsActive = pathname === '/requests';
  const categoryActive = pathname.startsWith('/category/');
  const wishlistActive = pathname === '/wishlist';
  const mobileCategoryChips = [
    {
      label: 'Books',
      fallbackSlug: 'books-study',
      match: (slug: string, name: string) =>
        slug.includes('books') || name.includes('textbook'),
    },
    {
      label: 'Cycles',
      fallbackSlug: 'cycles-accessories',
      match: (slug: string) => slug.includes('cycles'),
    },
    {
      label: 'Electronics',
      fallbackSlug: 'electronics-accessories',
      match: (slug: string, name: string) =>
        slug.includes('electronics') || name.includes('electronics'),
    },
    {
      label: 'Hostel',
      fallbackSlug: 'hostel-furniture',
      match: (slug: string, name: string) =>
        slug.includes('hostel') || name.includes('hostel'),
    },
    {
      label: 'Lab Kits',
      fallbackSlug: 'lab-manuals',
      match: (slug: string, name: string) =>
        slug.includes('lab') || name.includes('lab'),
    },
  ];

  const handleMobileSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = mobileQuery.trim();
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : '/explore');
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    await apiRequest('/api/notifications/read-all', {method: 'POST'}).catch(
      () => {}
    );
    refreshAll();
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast('Signed out.');
    navigate('/');
  };

  const handleSellClick = () => {
    setMobileOpen(false);
    if (!user) {
      navigate('/login', {state: {from: '/dashboard/listings/new'}});
      return;
    }
    if (isAdmin) {
      navigate('/admin');
      return;
    }
    navigate('/dashboard/listings/new');
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#111111]/5 bg-white transition-colors duration-200 md:bg-[#07110d] ${
        scrolled
          ? 'shadow-sm md:border-white/10'
          : 'md:border-white/[0.06]'
      }`}
    >
      <div className="md:hidden">
        <Container className="flex h-14 items-center gap-3">
          <Link
            to="/"
            className="shrink-0 font-display-sans text-lg font-extrabold tracking-[-0.04em] text-[#0c3b2e]"
          >
            {BRAND_INFO.name}<span className="text-[#0c3b2e]">.</span>
          </Link>
          <form
            onSubmit={handleMobileSearch}
            role="search"
            className="relative min-w-0 flex-1"
          >
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68686e]"
            />
            <input
              type="search"
              value={mobileQuery}
              onChange={(event) => setMobileQuery(event.target.value)}
              placeholder="Search campus finds"
              aria-label="Search marketplace"
              className="h-10 w-full rounded-full bg-[#f6f5f1] pl-9 pr-3 text-sm text-[#111111] outline-none placeholder:text-[#68686e] focus:ring-2 focus:ring-[#0c3b2e]/20"
            />
          </form>
          <Link
            to={user ? (isAdmin ? '/admin' : '/dashboard/notifications') : '/login'}
            aria-label="Notifications"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#111111] hover:bg-[#f6f5f1]"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {user && !isAdmin && unreadNotificationsCount > 0 && (
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-[#0c3b2e] ring-2 ring-white" />
            )}
          </Link>
        </Container>

        <nav
          aria-label="Browse categories"
          className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3"
        >
          <Link
            to="/explore"
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${
              pathname === '/explore' && !categoryActive
                ? 'bg-[#0c3b2e] text-white'
                : 'bg-[#f6f5f1] text-[#111111]'
            }`}
          >
            All
          </Link>
          {mobileCategoryChips.map(({label, fallbackSlug, match}) => {
            const category = categories.find((item) =>
              match(item.slug.toLowerCase(), item.shortName.toLowerCase())
            );
            const slug = category?.slug ?? fallbackSlug;
            return (
              <Link
                key={label}
                to={`/category/${slug}`}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${
                  pathname === `/category/${slug}`
                    ? 'bg-[#0c3b2e] text-white'
                    : 'bg-[#f6f5f1] text-[#111111]'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <Container className="hidden h-[72px] items-center justify-between gap-6 md:flex">
        <Link
          to="/"
          className="font-display-sans text-[22px] font-bold tracking-[-0.03em] text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07110d]"
        >
          {BRAND_INFO.name}
          <span className="text-[#a3e635]">.</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#b8c7bf]"
        >
          <Link
            to="/explore"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              exploreActive ? 'text-white' : ''
            }`}
          >
            <span>Explore</span>
            {exploreActive && (
              <motion.span
                layoutId="nav-lime-line"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#a3e635]"
              />
            )}
          </Link>

          <Link
            to="/requests"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              requestsActive ? 'text-white' : ''
            }`}
          >
            <span>Wanted Board</span>
            {requestsActive && (
              <motion.span
                layoutId="nav-lime-line"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#a3e635]"
              />
            )}
          </Link>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
              className={`relative inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer ${
                categoryActive || categoriesOpen ? 'text-white' : ''
              }`}
            >
              <span>Categories</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  categoriesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {categoryActive && (
                <motion.span
                  layoutId="nav-lime-line"
                  className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#a3e635]"
                />
              )}
            </button>

            <AnimatePresence>
              {categoriesOpen && (
                <motion.div
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: 6}}
                  transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
                  className="absolute top-full left-1/2 mt-2 w-[540px] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/12 bg-[#0b1c15] p-3 shadow-2xl shadow-black/50"
                >
                  <div className="grid grid-cols-2 gap-1.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        className="group flex items-start justify-between gap-2 rounded-xl p-3 transition-colors hover:bg-white/[0.06]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white group-hover:text-[#a3e635]">
                            {cat.name}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#91a69b]">
                            {cat.description}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-[#a3e635] tabular-nums shrink-0 pt-0.5">
                          {cat.count ?? 0}
                        </span>
                      </Link>
                    ))}
                    <Link
                      to="/explore?free=true"
                      className="group flex items-center justify-between gap-2 rounded-xl bg-[#a3e635] p-3 text-[#07110d] transition-colors hover:bg-[#bef264]"
                    >
                      <span className="text-sm font-semibold">
                        Free Giveaways
                      </span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/wishlist"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-white tabular-nums ${
              wishlistActive ? 'text-white' : ''
            }`}
          >
            <span>
              {wishlistIds.length > 0 ? `Saved (${wishlistIds.length})` : 'Saved'}
            </span>
            {wishlistActive && (
              <motion.span
                layoutId="nav-lime-line"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#a3e635]"
              />
            )}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {user && !isAdmin && (
            <div ref={notifRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Open notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#d3e1d9] transition-colors hover:bg-white/[0.1] hover:text-white cursor-pointer"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#a3e635] px-1 text-[10px] font-bold text-[#07110d]">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{opacity: 0, y: 8}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: 6}}
                    transition={{duration: 0.15}}
                    className="absolute right-0 top-full mt-2 w-80 overflow-hidden rounded-2xl border border-white/12 bg-[#0b1c15] shadow-2xl shadow-black/50"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                      <span className="text-xs font-semibold text-white">
                        Notifications
                      </span>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void handleMarkAllRead()}
                          className="text-[11px] font-medium text-[#a3e635] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 divide-y divide-white/[0.06] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-[#91a69b]">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || '/dashboard/notifications'}
                            onClick={() => {
                              void apiRequest(`/api/notifications/${n.id}/read`, {
                                method: 'POST',
                              }).then(() => refreshAll());
                              setNotifOpen(false);
                            }}
                            className={`block px-4 py-3 text-left transition hover:bg-white/[0.05] ${
                              n.read ? '' : 'bg-[#a3e635]/[0.06]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-xs font-semibold text-white">
                                {n.title}
                              </p>
                              <span className="shrink-0 text-[10px] text-[#7f9a8c]">
                                {formatRelativeDate(n.createdAt)}
                              </span>
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-[#9eb3a8]">
                              {n.body}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>
                    <Link
                      to="/dashboard/notifications"
                      className="block border-t border-white/10 py-2.5 text-center text-xs font-semibold text-[#a3e635] hover:bg-white/[0.04]"
                    >
                      View all notifications
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {!user ? (
            <Link
              to="/login"
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.1]"
            >
              Sign in
            </Link>
          ) : isAdmin ? (
            <Link
              to="/admin"
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#a3e635]/40 bg-[#a3e635]/10 px-3.5 py-2 text-sm font-medium text-[#d8f7a0] whitespace-nowrap shrink-0 transition-colors hover:bg-[#a3e635]/20"
            >
              <ShieldCheck className="h-4 w-4 text-[#a3e635]" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.1]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#a3e635]" aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          )}

          {isAdmin ? (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSellClick}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#a3e635] px-4 py-2 text-sm font-semibold text-[#07110d] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#bef264] active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>List an Item</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white transition-colors hover:bg-white/[0.12] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={{opacity: 0, height: 0}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="overflow-hidden border-t border-white/10 bg-[#0b1c15] md:hidden"
          >
            <Container className="py-5">
              <div className="flex flex-col gap-1">
                <Link
                  to="/explore"
                  className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium text-white hover:bg-white/[0.06]"
                >
                  <span>Explore Marketplace</span>
                  <ArrowUpRight className="h-4 w-4 text-[#a3e635]" />
                </Link>
                <Link
                  to="/requests"
                  className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium text-white hover:bg-white/[0.06]"
                >
                  <span>Wanted Request Board</span>
                  <ArrowUpRight className="h-4 w-4 text-[#a3e635]" />
                </Link>
                <Link
                  to="/explore?free=true"
                  className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium text-[#d8f7a0] hover:bg-white/[0.06]"
                >
                  <span>Free Giveaways</span>
                  <ArrowUpRight className="h-4 w-4 text-[#a3e635]" />
                </Link>
                <Link
                  to="/wishlist"
                  className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium text-white hover:bg-white/[0.06]"
                >
                  <span>Saved Wishlist</span>
                  <span className="font-mono text-xs text-[#a3e635] tabular-nums">
                    {wishlistIds.length}
                  </span>
                </Link>
                {user ? (
                  <Link
                    to={isAdmin ? '/admin' : '/dashboard'}
                    className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium text-[#d8f7a0] hover:bg-white/[0.06]"
                  >
                    <span>{isAdmin ? 'Admin Console' : 'Student Dashboard'}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-[#d8f7a0] hover:bg-white/[0.06]"
                  >
                    Sign in / Register
                  </Link>
                )}
              </div>

              {user ? (
                <div className="mt-5 flex flex-col gap-2">
                  {!isAdmin && (
                    <button
                      type="button"
                      onClick={handleSellClick}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#a3e635] px-4 text-sm font-semibold text-[#07110d] hover:bg-[#bef264] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>List an Item</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 text-sm font-medium text-rose-300"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSellClick}
                  className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#a3e635] px-4 text-sm font-semibold text-[#07110d] hover:bg-[#bef264] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>List an Item</span>
                </button>
              )}
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
