import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {ExternalLink, RotateCcw, Search, Trash2} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {Modal} from '@/src/components/ui/Modal';
import {adminService} from '@/src/services/adminService';
import {authService} from '@/src/services/authService';
import {productService} from '@/src/services/productService';
import type {Product} from '@/src/types/marketplace';
import {formatInr} from '@/src/utils/format';

export function AdminProductsPage() {
  useDocumentTitle('Moderate Products — Santheza Admin');
  const {user: admin} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [removeTarget, setRemoveTarget] = useState<Product | null>(null);
  const [removeReason, setRemoveReason] = useState('');

  const products = useMemo(() => {
    void catalogVersion;
    return productService.getAllProductsForAdmin();
  }, [catalogVersion]);

  const filtered = products.filter((item) => {
    const seller = authService.getUserById(item.sellerId);
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      (seller?.name.toLowerCase().includes(q) ?? false);
    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  const confirmRemove = () => {
    if (!admin || !removeTarget) return;
    const reason =
      removeReason.trim() || 'Removed for violating GCEM marketplace guidelines.';
    productService.removeListingAdmin(removeTarget.id, reason);
    adminService.logAction(admin, {
      action: 'Removed Listing',
      targetType: 'listing',
      targetLabel: removeTarget.title,
      details: reason,
    });
    setRemoveTarget(null);
    setRemoveReason('');
    refreshAll();
    showToast('Listing removed from public marketplace.');
  };

  const handleRestore = (item: Product) => {
    if (!admin) return;
    productService.restoreListingAdmin(item.id);
    adminService.logAction(admin, {
      action: 'Restored Listing',
      targetType: 'listing',
      targetLabel: item.title,
      details: 'Listing restored to active marketplace status.',
    });
    refreshAll();
    showToast(`"${item.title}" restored.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          All Marketplace Listings
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Inspect active, sold, expired, and removed items. Remove policy
          violations or restore eligible listings.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#0b1812]/8 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'active', 'sold', 'expired', 'removed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search item or seller..."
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
            {filtered.map((item) => {
              const seller = authService.getUserById(item.sellerId);
              return (
                <tr key={item.id} className="hover:bg-[#f8faf7]">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#0b1812]">{item.title}</p>
                    <p className="text-xs text-[#64786d]">{item.condition}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#4c5e54]">
                    {seller?.name ?? 'Unknown'}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0b1812]">
                    {formatInr(item.priceInr)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        item.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'sold'
                            ? 'bg-slate-200 text-slate-800'
                            : item.status === 'expired'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                      }`}
                    >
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
                      {item.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => setRemoveTarget(item)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      ) : item.status === 'removed' || item.status === 'expired' ? (
                        <button
                          type="button"
                          onClick={() => handleRestore(item)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#0b1812] px-3 py-1 text-xs font-semibold text-white"
                        >
                          <RotateCcw className="h-3 w-3 text-[#a3e635]" />
                          Restore
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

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
            onClick={confirmRemove}
            className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Remove Listing
          </button>
        </div>
      </Modal>
    </div>
  );
}
