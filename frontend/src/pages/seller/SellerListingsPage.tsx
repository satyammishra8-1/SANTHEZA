import {useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ProductImage} from '@/src/components/ui/ProductImage';
import {Modal} from '@/src/components/ui/Modal';
import {getDaysRemaining, productService} from '@/src/services/productService';
import type {Product} from '@/src/types/marketplace';
import {formatInr} from '@/src/utils/format';

type TabKey = 'active' | 'sold' | 'expired';

export function SellerListingsPage() {
  useDocumentTitle('My Listings — Santheza');
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [params, setParams] = useSearchParams();

  const tabParam = (params.get('tab') as TabKey) || 'active';
  const [activeTab, setActiveTab] = useState<TabKey>(
    ['active', 'sold', 'expired'].includes(tabParam) ? tabParam : 'active'
  );
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const listings = useMemo(() => {
    if (!user) return [];
    return productService.getSellerProducts(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion]);

  const counts = {
    active: listings.filter((p) => p.status === 'active').length,
    sold: listings.filter((p) => p.status === 'sold').length,
    expired: listings.filter(
      (p) => p.status === 'expired' || p.status === 'removed'
    ).length,
  };

  const filtered = listings.filter((item) => {
    const matchesTab =
      activeTab === 'expired'
        ? item.status === 'expired' || item.status === 'removed'
        : item.status === activeTab;
    const matchesQuery =
      !query.trim() ||
      item.title.toLowerCase().includes(query.trim().toLowerCase());
    return matchesTab && matchesQuery;
  });

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    setParams(tab === 'active' ? {} : {tab});
  };

  const handleMarkSold = (item: Product) => {
    productService.markListingSold(item.id);
    refreshAll();
    showToast(`"${item.title}" marked as sold.`);
  };

  const handleRenew = (item: Product) => {
    productService.renewListing(item.id);
    refreshAll();
    showToast(`"${item.title}" renewed for another 30 days.`);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    productService.deleteListing(deleteTarget.id);
    setDeleteTarget(null);
    refreshAll();
    showToast('Listing deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-[#5b6e64]">
            Track active 30-day cycles, mark items sold, edit details, or renew
            expired posts.
          </p>
        </div>
        <Link
          to="/dashboard/listings/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173024]"
        >
          <PlusCircle className="h-4 w-4 text-[#a3e635]" />
          Create Listing
        </Link>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#0b1812]/8 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(['active', 'sold', 'expired'] as TabKey[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => switchTab(tab)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition sm:text-sm ${
                activeTab === tab
                  ? 'bg-[#0b1812] text-white'
                  : 'text-[#4c5e54] hover:bg-[#f2f6ef]'
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73867c]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your listings..."
            className="w-full rounded-xl border border-[#0b1812]/12 bg-[#f8faf7] py-2 pl-9 pr-3 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
          />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-bold text-[#0b1812]">
            No {activeTab} listings
          </p>
          <p className="mt-1 text-sm text-[#5b6e64]">
            {activeTab === 'active'
              ? 'Publish an item you no longer need to reach GCEM students.'
              : `You currently have no ${activeTab} items.`}
          </p>
          {activeTab === 'active' && (
            <Link
              to="/dashboard/listings/new"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <PlusCircle className="h-4 w-4 text-[#a3e635]" />
              List Your First Item
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const daysLeft = getDaysRemaining(item.expiresAt);
            const expiringSoon = item.status === 'active' && daysLeft <= 5;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#0b1812]/8 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#edf2ea] sm:w-32">
                  <ProductImage
                    media={item.media[0]}
                    className="h-full w-full"
                    imgClassName="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        item.status === 'active'
                          ? expiringSoon
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-emerald-100 text-emerald-800'
                          : item.status === 'sold'
                            ? 'bg-slate-200 text-slate-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {item.status === 'active' && expiringSoon && (
                        <Clock className="h-3 w-3" />
                      )}
                      {item.status === 'active'
                        ? expiringSoon
                          ? `Expiring in ${daysLeft}d`
                          : `${daysLeft}d left`
                        : item.status}
                    </span>
                    <span className="text-xs text-[#64786d]">
                      {item.condition}
                    </span>
                  </div>

                  <h3 className="mt-1.5 truncate font-display text-base font-bold text-[#0b1812]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 font-mono text-sm font-bold text-[#143d2b]">
                    {formatInr(item.priceInr)}
                  </p>
                  {item.removedReason && (
                    <p className="mt-1 text-xs text-rose-700">
                      Moderation note: {item.removedReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.status === 'active' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleMarkSold(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1812] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#19382a]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#a3e635]" />
                        Mark Sold
                      </button>
                      <Link
                        to={`/dashboard/listings/${item.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#0b1812]/15 px-3 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <Link
                        to={`/product/${item.id}`}
                        className="inline-flex items-center justify-center rounded-xl border border-[#0b1812]/15 p-2 text-[#455a4f] hover:bg-[#f2f6ef]"
                        aria-label="View public listing"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  )}
                  {(item.status === 'expired' || item.status === 'sold') &&
                    item.status === 'expired' && (
                      <button
                        type="button"
                        onClick={() => handleRenew(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#a3e635] px-3.5 py-2 text-xs font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Renew 30 Days
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    aria-label="Delete listing"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete listing?"
      >
        <p className="text-sm text-[#4a5d53]">
          Are you sure you want to permanently remove{' '}
          <strong className="text-[#0b1812]">"{deleteTarget?.title}"</strong>?
          This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-sm font-semibold text-[#0b1812]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Delete Listing
          </button>
        </div>
      </Modal>
    </div>
  );
}
