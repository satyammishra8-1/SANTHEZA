import {useMemo} from 'react';
import {Link} from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  Heart,
  MessageSquare,
  Package,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {notificationService} from '@/src/services/notificationService';
import {getDaysRemaining, productService} from '@/src/services/productService';
import {transactionService} from '@/src/services/transactionService';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

export function StudentDashboardPage() {
  useDocumentTitle('Dashboard — Santheza');
  const {user, isVerifiedStudent} = useAuth();
  const {catalogVersion, unreadMessagesCount, wishlistIds} = useMarketplace();

  const data = useMemo(() => {
    if (!user) return null;
    const myListings = productService.getSellerProducts(user.id);
    const expiringSoon = productService.getExpiringSoonProducts(user.id);
    const notifications = notificationService
      .getNotificationsForUser(user.id)
      .slice(0, 4);
    const transactions = transactionService
      .getTransactionsForUser(user.id)
      .slice(0, 3);
    return {
      activeCount: myListings.filter((p) => p.status === 'active').length,
      soldCount: myListings.filter((p) => p.status === 'sold').length,
      expiredCount: myListings.filter((p) => p.status === 'expired').length,
      expiringSoon,
      notifications,
      transactions,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion]);

  if (!user || !data) return null;

  const stats = [
    {
      label: 'Active Listings',
      value: data.activeCount,
      icon: Package,
      to: '/dashboard/listings',
    },
    {
      label: 'Items Sold',
      value: data.soldCount,
      icon: CheckCircle2,
      to: '/dashboard/listings?tab=sold',
    },
    {
      label: 'Expired Listings',
      value: data.expiredCount,
      icon: Clock,
      to: '/dashboard/listings?tab=expired',
    },
    {
      label: 'Saved Items',
      value: wishlistIds.length,
      icon: Heart,
      to: '/wishlist',
    },
    {
      label: 'Unread Messages',
      value: unreadMessagesCount,
      icon: MessageSquare,
      to: '/dashboard/messages',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#07110d] p-6 text-white sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#a3e635]">
              {user.department} · {user.year}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
              Hello, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-1.5 text-sm text-[#a6bbb0]">
              Manage your campus listings, buyer enquiries, direct payments, and
              saved items from one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/dashboard/listings/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
            >
              <PlusCircle className="h-4 w-4" />
              Create Listing
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore Campus
            </Link>
          </div>
        </div>
      </div>

      {/* Verification banner for non-verified accounts */}
      {!isVerifiedStudent && (
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            {user.verificationStatus === 'rejected' ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            ) : (
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            )}
            <div>
              <p className="text-sm font-bold text-[#0b1812]">
                {user.verificationStatus === 'rejected'
                  ? 'Campus ID Verification Rejected'
                  : 'Verification Pending Review'}
              </p>
              <p className="mt-0.5 text-xs text-[#54665c]">
                {user.verificationStatus === 'rejected'
                  ? user.rejectionReason ||
                    'Please re-upload a clearer College ID photo.'
                  : 'You can browse and save items now. Listing creation and messaging unlock once an admin approves your GCEM ID.'}
              </p>
            </div>
          </div>
          <Link
            to="/verify-email"
            className="shrink-0 rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white"
          >
            Check Status
          </Link>
        </div>
      )}

      {/* Day 25+ expiry alert */}
      {data.expiringSoon.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-orange-200 bg-orange-50/80 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
            <div>
              <p className="text-sm font-bold text-[#0b1812]">
                {data.expiringSoon.length} listing
                {data.expiringSoon.length > 1 ? 's' : ''} expiring within 5 days
              </p>
              <p className="mt-0.5 text-xs text-[#5c5145]">
                {data.expiringSoon
                  .map(
                    (item) =>
                      `${item.title} (${getDaysRemaining(item.expiresAt)}d left)`
                  )
                  .join(' · ')}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/listings"
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-orange-300 bg-white px-4 py-2 text-xs font-semibold text-orange-800 hover:bg-orange-100"
          >
            Review & Renew
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="group rounded-2xl border border-[#0b1812]/8 bg-white p-5 transition hover:border-[#0b1812]/25 hover:shadow-sm"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4ea] text-[#0b1812] transition group-hover:bg-[#0b1812] group-hover:text-[#a3e635]">
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-4 font-display text-2xl font-bold text-[#0b1812]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#5b6e64]">
                {stat.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Bottom 2-column Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0b1812]">
              <Bell className="h-4 w-4 text-[#4a6657]" />
              Recent Notifications
            </h2>
            <Link
              to="/dashboard/notifications"
              className="text-xs font-semibold text-[#1b4d37] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.notifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6b7d73]">
                No notifications yet.
              </p>
            ) : (
              data.notifications.map((n) => (
                <Link
                  key={n.id}
                  to={n.link || '/dashboard/notifications'}
                  className={`block rounded-2xl border p-3.5 transition hover:border-[#0b1812]/20 ${
                    n.read
                      ? 'border-[#0b1812]/6 bg-[#fafcfa]'
                      : 'border-[#a3e635]/40 bg-[#f3f9ec]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0b1812]">
                      {n.title}
                    </p>
                    <span className="shrink-0 text-[11px] text-[#6b7d73]">
                      {formatRelativeDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4f6258]">{n.body}</p>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0b1812]">
              <CreditCard className="h-4 w-4 text-[#4a6657]" />
              Recent Payment Coordination
            </h2>
            <Link
              to="/dashboard/payments"
              className="text-xs font-semibold text-[#1b4d37] hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.transactions.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6b7d73]">
                No direct payment records yet.
              </p>
            ) : (
              data.transactions.map((txn) => (
                <Link
                  key={txn.id}
                  to="/dashboard/payments"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#0b1812]/8 bg-[#fafcfa] p-3.5 transition hover:border-[#0b1812]/20"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0b1812]">
                      {txn.productTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5b6e64]">
                      {txn.method} ·{' '}
                      <span className="capitalize">
                        {txn.status.replace('_', ' ')}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-[#0b1812]">
                    {formatInr(txn.amountInr)}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
