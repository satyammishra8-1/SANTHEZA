import {ClipboardList, Compass, Heart, LayoutGrid} from 'lucide-react';
import {Link, useLocation} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';

export function MarketplaceSubnav() {
  const {pathname} = useLocation();
  const {isAuthenticated, isAdmin} = useAuth();
  const {categories, wishlistIds} = useMarketplace();

  const isExplore = pathname === '/explore';
  const isRequests = pathname === '/requests';
  const isCategory = pathname.startsWith('/category/');
  const isSaved = pathname === '/wishlist';

  // Authenticated students already have the standard DashboardLayout sidebar.
  // Only render category quick-pills when browsing /category/:slug so navigation is never duplicated.
  if (isAuthenticated && !isAdmin) {
    if (!isCategory || categories.length === 0) return null;
    return (
      <div className="mb-4 flex items-center gap-2 overflow-x-auto rounded-2xl border border-[#e2e7e0] bg-white px-4 py-2.5">
        {categories.map((cat) => {
          const active = pathname === `/category/${cat.slug}`;
          return (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-[#0b1812] text-[#a3e635]'
                  : 'text-[#4f6258] hover:bg-[#f2f6ef] hover:text-[#0b1812]'
              }`}
            >
              {cat.shortName}
            </Link>
          );
        })}
      </div>
    );
  }

  const navItems = [
    {
      to: '/explore',
      label: 'Explore',
      icon: Compass,
      active: isExplore,
    },
    {
      to: '/requests',
      label: 'Wanted Board',
      icon: ClipboardList,
      active: isRequests,
    },
    {
      to: categories[0] ? `/category/${categories[0].slug}` : '/explore',
      label: 'Categories',
      icon: LayoutGrid,
      active: isCategory,
    },
    {
      to: '/wishlist',
      label: wishlistIds.length > 0 ? `Saved (${wishlistIds.length})` : 'Saved',
      icon: Heart,
      active: isSaved,
    },
  ];

  return (
    <div className="border-b border-[#e2e7e0] bg-white">
      <Container>
        <nav
          aria-label="Marketplace sections"
          className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  item.active
                    ? 'bg-[#0b1812] text-[#a3e635]'
                    : 'bg-[#f4f7f2] text-[#455a4f] hover:bg-[#e7efe4] hover:text-[#0b1812]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {isCategory && categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto border-t border-[#eef2ec] py-2.5 no-scrollbar">
            {categories.map((cat) => {
              const active = pathname === `/category/${cat.slug}`;
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#14533c] text-white'
                      : 'text-[#4f6258] hover:bg-[#f2f6ef] hover:text-[#0b1812]'
                  }`}
                >
                  {cat.shortName}
                </Link>
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}
