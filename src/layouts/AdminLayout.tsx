import {useState} from 'react';
import {Link, NavLink, Outlet, useNavigate} from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Flag,
  FolderKanban,
  LogOut,
  Megaphone,
  Menu,
  Package,
  ShieldCheck,
  Store,
  Users,
  X,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {adminService} from '@/src/services/adminService';
import {authService} from '@/src/services/authService';

export function AdminLayout() {
  const {user, logout} = useAuth();
  const {catalogVersion, showToast} = useMarketplace();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingVerifications = authService
    .getStudents()
    .filter((s) => s.verificationStatus === 'pending').length;
  const pendingReports = adminService
    .getReports()
    .filter((r) => r.status === 'pending').length;
  void catalogVersion;

  const navItems = [
    {to: '/admin', label: 'Overview', icon: BarChart3, end: true},
    {
      to: '/admin/students',
      label: 'Students',
      icon: Users,
      badge: pendingVerifications,
    },
    {to: '/admin/products', label: 'Products', icon: Package},
    {
      to: '/admin/reports',
      label: 'Reports',
      icon: Flag,
      badge: pendingReports,
    },
    {to: '/admin/categories', label: 'Categories', icon: FolderKanban},
    {to: '/admin/announcements', label: 'Announcements', icon: Megaphone},
    {to: '/admin/activity', label: 'Activity Log', icon: Activity},
  ];

  const handleLogout = () => {
    logout();
    showToast('Signed out from Admin Console.');
    navigate('/');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[#050d0a] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div>
          <Link to="/" className="font-display text-xl font-bold tracking-tight">
            Santheza<span className="text-[#a3e635]">.</span>
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#a3e635]">
            Admin Moderation
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#9db6a7] hover:bg-white/10 lg:hidden"
          aria-label="Close admin menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#a3e635]/15 text-[#a3e635]">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="truncate text-[11px] text-[#8fa99b]">
              Campus Moderator
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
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
                    ? 'bg-[#a3e635] text-[#050d0a]'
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
                          ? 'bg-[#050d0a] text-[#a3e635]'
                          : 'bg-amber-400/20 text-amber-200'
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
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#b7cbbf] hover:bg-white/5 hover:text-white"
        >
          <Store className="h-4 w-4" />
          View Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f2f5f0]">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 shadow-2xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0b1812]/10 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#0b1812]/12 p-2 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="font-display text-sm font-bold text-[#0b1812] sm:text-base">
                Santheza Admin Console
              </p>
              <p className="hidden text-xs text-[#5b6e64] sm:block">
                Demo moderation environment · GCEM Campus
              </p>
            </div>
          </div>

          <span className="rounded-full bg-[#eef4ea] px-3 py-1 text-[11px] font-semibold text-[#184430]">
            Simulated Mode
          </span>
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
