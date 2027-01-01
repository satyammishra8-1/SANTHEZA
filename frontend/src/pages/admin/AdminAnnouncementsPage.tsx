import {useEffect, useState, type FormEvent} from 'react';
import {Megaphone, Pin, PlusCircle, Power, Trash2} from 'lucide-react';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiAnnouncement} from '@/src/types/api';
import {formatRelativeDate} from '@/src/utils/format';

const CATEGORIES: ApiAnnouncement['category'][] = [
  'Notice',
  'Exam Week',
  'Safety',
  'Campus',
];

export function AdminAnnouncementsPage() {
  useDocumentTitle('Campus Announcements — Santheza Admin');
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [announcements, setAnnouncements] = useState<ApiAnnouncement[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] =
    useState<ApiAnnouncement['category']>('Notice');
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{announcements: ApiAnnouncement[]}>('/api/admin/announcements')
      .then((res) => setAnnouncements(res.announcements))
      .catch(() => setAnnouncements([]));
  }, [catalogVersion]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify({title, body, category, pinned}),
      });
      setTitle('');
      setBody('');
      setCategory('Notice');
      setPinned(false);
      setModalOpen(false);
      refreshAll();
      showToast('Announcement published.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to publish.');
    }
  };

  const handleToggleActive = async (item: ApiAnnouncement) => {
    await apiRequest(`/api/admin/announcements/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({active: !item.active}),
    });
    refreshAll();
  };

  const handleTogglePin = async (item: ApiAnnouncement) => {
    await apiRequest(`/api/admin/announcements/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({pinned: !item.pinned}),
    });
    refreshAll();
  };

  const handleDelete = async (item: ApiAnnouncement) => {
    await apiRequest(`/api/admin/announcements/${item.id}`, {
      method: 'DELETE',
    });
    refreshAll();
    showToast('Announcement deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
            College Announcements
          </h1>
          <p className="mt-1 text-sm text-[#5b6e64]">
            Publish official GCEM notices for exam weeks and campus safety.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19382a] cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 text-[#a3e635]" />
          New Announcement
        </button>
      </div>

      <div className="space-y-3">
        {announcements.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-14 text-center">
            <Megaphone className="mx-auto h-8 w-8 text-[#9cb0a5]" />
            <p className="mt-3 font-display text-base font-bold text-[#0b1812]">
              No announcements yet
            </p>
          </div>
        ) : (
          announcements.map((item) => (
            <article
              key={item.id}
              className={`rounded-2xl border p-5 ${
                item.active
                  ? 'border-[#0b1812]/10 bg-white'
                  : 'border-dashed border-slate-300 bg-slate-50 opacity-80'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        item.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.active ? 'Visible' : 'Hidden'}
                    </span>
                    <span className="rounded-full bg-[#eef4ea] px-2.5 py-0.5 font-semibold text-[#184430]">
                      {item.category}
                    </span>
                    {item.pinned && (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </span>
                    )}
                    <span className="text-[#6b7d73]">
                      {formatRelativeDate(item.createdAt)} · {item.publishedBy}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-base font-bold text-[#0b1812]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4f6258]">
                    {item.body}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleTogglePin(item)}
                    className="rounded-full border border-[#0b1812]/15 px-3 py-1.5 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef] cursor-pointer"
                  >
                    {item.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#0b1812]/15 px-3 py-1.5 text-xs font-semibold text-[#4c5e54] hover:bg-[#f2f6ef] cursor-pointer"
                  >
                    <Power className="h-3.5 w-3.5" />
                    {item.active ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    className="rounded-full border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Campus Announcement"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Message *
            </label>
            <textarea
              rows={3}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ApiAnnouncement['category'])
              }
              className="rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2 text-sm outline-none focus:border-[#0b1812]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#2e4037]">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0b1812]"
              />
              Pin to top of homepage
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0b1812] px-5 py-2 text-xs font-bold text-white"
            >
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
