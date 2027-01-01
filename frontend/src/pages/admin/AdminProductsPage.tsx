import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {ExternalLink, RotateCcw, Search, Trash2} from 'lucide-react';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiListing} from '@/src/types/api';
import {formatInr} from '@/src/utils/format';

export function AdminProductsPage() {
  useDocumentTitle('Moderate Listings — Santheza Admin');
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [products, setProducts] = useState<ApiListing[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [removeTarget, setRemoveTarget] = useState<ApiListing | null>(null);
  const [removeReason, setRemoveReason] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams({page: String(page), limit: '25'});
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    if (query.trim()) qs.set('q', query.trim());

    apiRequest<{items: ApiListing[]; pagination: {totalPages: number}}>(
      `/api/admin/listings?${qs.toString()}`
    )
      .then((res) => {
        setProducts(res.items);
        setTotalPages(res.pagination.totalPages);
      })
      .catch(() => setProducts([]));
  }, [catalogVersion, page, statusFilter, query]);

  const confirmRemove = async () => {
    if (!removeTarget) return;
    try {
      await apiRequest(`/api/admin/listings/${removeTarget.id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({
          action: 'remove',
          reason:
            removeReason.trim() ||
            'Removed for violating campus marketplace guidelines.',
        }),
      });
      setRemoveTarget(null);
      setRemoveReason('');
      refreshAll();
      showToast('Listing removed.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  const handleRestore = async (item: ApiListing) => {
    try {
      await apiRequest(`/api/admin/listings/${item.id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({action: 'restore'}),
      });
      refreshAll();
      showToast(`"${item.title}" restored.`);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Restore failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          All Marketplace Listings
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Inspect and moderate active, reserved, sold, and removed listings.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#0b1812]/8 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'active', 'reserved', 'sold', 'removed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0b1812] text-white'
                  : 'text-[#4c5e54] hover:bg-[#f2f6ef]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73867c]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search listing title..."
            className="w-full rounded-xl border border-[#0b1812]/12 bg-[#f8faf7] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#0b1812]/8 bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-[#0b1812]/8 bg-[#fafcfa] text-xs font-semibold uppercase tracking-wider text-[#5b6e64]">
            <tr>
              <th className="px-5 py-3.5">Listing</th>
              <th className="px-5 py-3.5">Seller</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0b1812]/6">
            {products.map((item) => (
              <tr key={item.id} className="hover:bg-[#f8faf7]">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#0b1812]">{item.title}</p>
                  <p className="text-xs text-[#64786d]">{item.condition}</p>
                </td>
                <td className="px-5 py-3.5 text-xs text-[#4c5e54]">
                  {item.seller?.name ?? 'Unknown'}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0b1812]">
                  {item.isFree || item.priceInr === 0
                    ? 'FREE'
                    : formatInr(item.priceInr)}
                </td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-[#eef4ea] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#184430]">
                    {item.status}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-2">
                    <Link
                      to={`/product/${item.id}`}
                      className="rounded-full border border-[#0b1812]/15 p-1.5 text-[#4c5e54] hover:bg-[#f2f6ef]"
                      aria-label="Open listing"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    {item.status === 'active' || item.status === 'reserved' ? (
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(item)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    ) : item.status === 'removed' ? (
                      <button
                        type="button"
                        onClick={() => void handleRestore(item)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0b1812] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3 text-[#a3e635]" />
                        Restore
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-[#4c5e54]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Remove listing from marketplace"
      >
        <p className="text-sm text-[#4a5d53]">
          Provide a moderation reason for removing{' '}
          <strong>"{removeTarget?.title}"</strong>.
        </p>
        <input
          type="text"
          value={removeReason}
          onChange={(e) => setRemoveReason(e.target.value)}
          placeholder="Reason (e.g. prohibited item, duplicate post)"
          className="mt-4 w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm outline-none focus:border-[#0b1812]"
        />
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setRemoveTarget(null)}
            className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirmRemove()}
            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Remove Listing
          </button>
        </div>
      </Modal>
    </div>
  );
}
