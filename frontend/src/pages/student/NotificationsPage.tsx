import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ClipboardList,
  Handshake,
  MessageSquare,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {apiRequest} from '@/src/services/apiClient';
import type {ApiNotification} from '@/src/types/api';
import {formatRelativeDate} from '@/src/utils/format';

function getIcon(type: string) {
  if (type === 'message') return MessageSquare;
  if (type === 'request_response') return ClipboardList;
  if (type.startsWith('offer_') || type.includes('transaction') || type.includes('reservation')) {
    return Handshake;
  }
  return Bell;
}

export function NotificationsPage() {
  useDocumentTitle('Notifications — Santheza');
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [items, setItems] = useState<ApiNotification[]>([]);

  useEffect(() => {
    if (!user) return;
    apiRequest<{items: ApiNotification[]}>('/api/notifications')
      .then((res) => setItems(res.items))
      .catch(() => setItems([]));
  }, [user, catalogVersion]);

  const filtered = filter === 'unread' ? items.filter((n) => !n.read) : items;

  const handleMarkRead = async (id: string) => {
    await apiRequest(`/api/notifications/${id}/read`, {method: 'POST'}).catch(
      () => {}
    );
    refreshAll();
  };

  const handleMarkAll = async () => {
    await apiRequest('/api/notifications/read-all', {method: 'POST'}).catch(
      () => {}
    );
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
            Real-time messages, offers, reservations, and wanted request
            responses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleMarkAll()}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef] cursor-pointer"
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
            className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition cursor-pointer ${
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
        {filtered.length === 0 ? (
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
          filtered.map((n) => {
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
                      onClick={() => void handleMarkRead(n.id)}
                      className="rounded-full bg-[#0b1812] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Open
                    </Link>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => void handleMarkRead(n.id)}
                      className="rounded-full border border-[#0b1812]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b1812] cursor-pointer"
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
