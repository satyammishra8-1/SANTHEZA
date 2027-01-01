import {ArrowUpRight} from 'lucide-react';
import {Link, useNavigate} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {BRAND_INFO} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';

export function Footer() {
  const {categories} = useMarketplace();
  const {user} = useAuth();
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  const handleSellClick = () => {
    if (!user) {
      navigate('/login', {state: {from: '/dashboard/listings/new'}});
      return;
    }
    navigate('/dashboard/listings/new');
  };

  return (
    <footer className="bg-[#07110d] pb-20 text-[#d4e0d9] md:pb-0">
      <Container className="py-16 sm:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Link
              to="/"
              className="font-display-sans text-4xl font-bold tracking-[-0.035em] text-white sm:text-5xl"
            >
              {BRAND_INFO.name}
              <span className="text-[#a3e635]">.</span>
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#9cb0a5] sm:text-[15px]">
              A private student marketplace built for{' '}
              {BRAND_INFO.collegeName}, {BRAND_INFO.city}. Santheza holds no
              money and charges zero commission—every trade stays directly
              between peers.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/explore"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#a3e635] px-5 text-sm font-semibold text-[#07110d] transition-colors hover:bg-[#bef264]"
              >
                <span>Browse Marketplace</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleSellClick}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-white/15 bg-white/[0.05] px-5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1] cursor-pointer"
              >
                List an Item
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-6 lg:pl-12">
            <div>
              <h3 className="text-xs font-semibold text-[#8ba095]">Navigate</h3>
              <ul className="mt-4 space-y-3 text-sm text-[#d4e0d9]">
                <li>
                  <Link to="/" className="transition-colors hover:text-[#a3e635]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="transition-colors hover:text-[#a3e635]">
                    Explore listings
                  </Link>
                </li>
                <li>
                  <Link to="/requests" className="transition-colors hover:text-[#a3e635]">
                    Wanted Request Board
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore?free=true"
                    className="transition-colors hover:text-[#a3e635]"
                  >
                    Free Giveaways
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="transition-colors hover:text-[#a3e635]">
                    Saved wishlist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#8ba095]">Categories</h3>
              <ul className="mt-4 space-y-3 text-sm text-[#d4e0d9]">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="transition-colors hover:text-[#a3e635]"
                    >
                      {cat.shortName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-7 text-xs text-[#8ba095] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              © <span className="tabular-nums">{year}</span> {BRAND_INFO.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{BRAND_INFO.campusLocation}</span>
          </div>
          <span>Verified peers · Campus handovers · Zero commission</span>
        </div>
      </Container>
    </footer>
  );
}
