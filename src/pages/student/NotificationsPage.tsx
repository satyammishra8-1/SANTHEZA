import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Clock,
  CreditCard,
  Megaphone,
  MessageSquare,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {notificationService} from '@/src/services/notificationService';
import type {NotificationType} from '@/src/types/marketplace';
import {formatRelativeDate} from '@/src/utils/format';

function getIcon(type: NotificationType) {
  if (type === 'message' || type === 'enquiry') return MessageSquare;
  if (type === 'payment_update') return CreditCard;
  if (type === 'expiry_reminder' || type === 'listing_expired') return Clock;
  if (type === 'admin_announcement') return Megaphone;
  return Bell;
}

export function NotificationsPage() {
  useDocumentTitle('Notifications — Santheza');
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = useMemo(() => {
    if (!user) return [];
    const list = notificationService.getNotificationsForUser(user.id);
    return filter === 'unread' ? list.filter((n) => !n.read) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion, filter]);

  const handleMarkRead = (id: string) => {
    notificationService.markRead(id);
    refreshAll();
  };

  const handleMarkAll = () => {
    if (!user) return;
    notificationService.markAllRead(user.id);
    refreshAll();
    showToast('All notifications marked read.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-[#5b6e64]">
            Messages, payment updates, 25-day expiry reminders, and campus
            announcements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAll}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef]"
        >
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </button>
      </div>

      <div className="flex gap-2">
        {(['all', 'unread'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
              filter === tab
                ? 'bg-[#0b1812] text-white'
                : 'border border-[#0b1812]/12 bg-white text-[#4c5e54]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-14 text-center">
            <Bell className="mx-auto h-8 w-8 text-[#9cb0a5]" />
            <p className="mt-3 font-display text-base font-bold text-[#0b1812]">
              You’re all caught up
            </p>
            <p className="mt-1 text-xs text-[#64786d]">
              No {filter === 'unread' ? 'unread ' : ''}notifications right now.
            </p>
          </div>
        ) : (
          items.map((n) => {
            const Icon = getIcon(n.type);
            return (
              <div
                key={n.id}
                className={`flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                  n.read
                    ? 'border-[#0b1812]/8 bg-white'
                    : 'border-[#a3e635]/50 bg-[#f4faec]'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1812] text-[#a3e635]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#0b1812]">{n.title}</p>
                    <span className="text-[11px] text-[#6b7d73]">
                      {formatRelativeDate(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#4a5d53]">{n.body}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {n.link && (
                    <Link
                      to={n.link}
                      onClick={() => handleMarkRead(n.id)}
                      className="rounded-full bg-[#0b1812] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Open
                    </Link>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="rounded-full border border-[#0b1812]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b1812]"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
