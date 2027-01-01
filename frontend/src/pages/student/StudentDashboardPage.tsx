import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Handshake,
  Heart,
  MessageSquare,
  Package,
  PlusCircle,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {apiRequest} from '@/src/services/apiClient';
import type {
  ApiListing,
  ApiNotification,
  ApiTransaction,
} from '@/src/types/api';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

export function StudentDashboardPage() {
  useDocumentTitle('Dashboard — Santheza');
  const {user} = useAuth();
  const {catalogVersion, unreadMessagesCount, wishlistIds} = useMarketplace();

  const [listings, setListings] = useState<ApiListing[]>([]);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [transactions, setTransactions] = useState<ApiTransaction[]>([]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{items: ApiListing[]}>('/api/listings/mine')
      .then((res) => setListings(res.items))
      .catch(() => {});
    apiRequest<{items: ApiNotification[]}>('/api/notifications')
      .then((res) => setNotifications(res.items.slice(0, 4)))
      .catch(() => {});
    apiRequest<{transactions: ApiTransaction[]}>('/api/transactions/mine')
      .then((res) => setTransactions(res.transactions.slice(0, 3)))
      .catch(() => {});
  }, [user, catalogVersion]);

  if (!user) return null;

  const activeCount = listings.filter((p) => p.status === 'active').length;
  const reservedCount = listings.filter((p) => p.status === 'reserved').length;
  const soldCount = listings.filter((p) => p.status === 'sold').length;

  const stats = [
    {
      label: 'Active Listings',
      value: activeCount,
      icon: Package,
      to: '/dashboard/listings',
    },
    {
      label: 'Reserved',
      value: reservedCount,
      icon: Handshake,
      to: '/dashboard/listings?tab=reserved',
    },
    {
      label: 'Completed Sales',
      value: soldCount,
      icon: CheckCircle2,
      to: '/dashboard/listings?tab=sold',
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
              {user.department || 'GCEM Campus'}
              {user.semester ? ` · Sem ${user.semester}` : ''}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">
              Hello, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-1.5 text-sm text-[#a6bbb0]">
              Manage your campus listings, offers, real-time chats, and
              handovers from one place.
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
              to="/requests"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <ClipboardList className="h-4 w-4 text-[#a3e635]" />
              Wanted Board
            </Link>
          </div>
        </div>
      </div>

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
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6b7d73]">
                No notifications yet.
              </p>
            ) : (
              notifications.map((n) => (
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
              <Handshake className="h-4 w-4 text-[#4a6657]" />
              Recent Campus Handovers
            </h2>
            <Link
              to="/dashboard/payments"
              className="text-xs font-semibold text-[#1b4d37] hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {transactions.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#6b7d73]">
                No active handovers yet.
              </p>
            ) : (
              transactions.map((txn) => (
                <Link
                  key={txn.id}
                  to="/dashboard/payments"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#0b1812]/8 bg-[#fafcfa] p-3.5 transition hover:border-[#0b1812]/20"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0b1812]">
                      {txn.listing?.title ?? 'Campus Item'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5b6e64]">
                      {txn.pickupPoint} ·{' '}
                      <span className="capitalize">
                        {txn.status.replace('_', ' ')}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-[#0b1812]">
                    {txn.agreedAmountInr === 0
                      ? 'FREE'
                      : formatInr(txn.agreedAmountInr)}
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
