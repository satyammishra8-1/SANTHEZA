import {useEffect, useState, type FormEvent} from 'react';
import {useNavigate} from 'react-router-dom';
import {
  ClipboardList,
  MessageSquare,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import {MarketplaceSubnav} from '@/src/components/marketplace/MarketplaceSubnav';
import {Container} from '@/src/components/ui/Container';
import {Modal} from '@/src/components/ui/Modal';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiBuyerRequest} from '@/src/types/api';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

export function RequestsPage() {
  useDocumentTitle('Wanted Request Board — Santheza');
  const {user, isAuthenticated} = useAuth();
  const {categories, catalogVersion, refreshAll, showToast} = useMarketplace();
  const navigate = useNavigate();

  const [requests, setRequests] = useState<ApiBuyerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categorySlug, setCategorySlug] = useState('books-study');
  const [budget, setBudget] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [respondTarget, setRespondTarget] = useState<ApiBuyerRequest | null>(
    null
  );
  const [respondMessage, setRespondMessage] = useState('');

  useEffect(() => {
    const qs = new URLSearchParams();
    if (query.trim()) qs.set('q', query.trim());
    if (categoryFilter !== 'all') qs.set('category', categoryFilter);
    setLoading(true);
    apiRequest<{items: ApiBuyerRequest[]}>(`/api/requests?${qs.toString()}`)
      .then((res) => setRequests(res.items))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, [query, categoryFilter, catalogVersion]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', {state: {from: '/requests'}});
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          categorySlug,
          maxBudgetInr: Number(budget) || 0,
        }),
      });
      setTitle('');
      setDescription('');
      setBudget('');
      setCreateOpen(false);
      refreshAll();
      showToast('Wanted request posted!');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to post request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespond = async (e: FormEvent) => {
    e.preventDefault();
    if (!respondTarget) return;
    if (!isAuthenticated) {
      navigate('/login', {state: {from: '/requests'}});
      return;
    }
    try {
      const res = await apiRequest<{conversationId: string}>(
        `/api/requests/${respondTarget.id}/respond`,
        {
          method: 'POST',
          body: JSON.stringify({message: respondMessage}),
        }
      );
      setRespondTarget(null);
      setRespondMessage('');
      refreshAll();
      navigate(`/dashboard/messages/${res.conversationId}`);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not send response.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/api/requests/${id}`, {method: 'DELETE'});
      refreshAll();
      showToast('Request deleted.');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete.');
    }
  };

  return (
    <>
      <MarketplaceSubnav />
      <section className="bg-[#f6f8f4] py-10 sm:py-12">
      <Container>
        <div className="mb-8 flex flex-col gap-4 border-b border-[#ded9ce] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#14533c]">
              GCEM Demand Board
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0b1812] sm:text-4xl">
              Wanted Request Board
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#515b57]">
              Looking for a textbook, calculator, or lab coat? Post your budget
              here so seniors who have it can reach out directly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!isAuthenticated) {
                navigate('/login', {state: {from: '/requests'}});
                return;
              }
              setCreateOpen(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173024] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 text-[#a3e635]" />
            Post Wanted Request
          </button>
        </div>

        <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-[#e2e7e0] bg-white p-3.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73867c]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search requests (e.g. Engineering Mathematics, Casio)..."
              className="w-full rounded-xl border border-[#0b1812]/12 bg-[#f8faf7] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#0b1812]/12 bg-[#f8faf7] px-3.5 py-2 text-sm outline-none focus:border-[#0b1812]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.shortName}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-[#e2e7e0] bg-white"
              />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#cfd8cc] bg-white p-14 text-center">
            <ClipboardList className="mx-auto h-9 w-9 text-[#9cb0a5]" />
            <p className="mt-3 font-display text-lg font-bold text-[#0b1812]">
              No open requests yet
            </p>
            <p className="mt-1 text-sm text-[#5b6e64]">
              Post what you need and your max budget to notify peers on campus.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {requests.map((reqItem) => {
              const isMine = user?.id === reqItem.requesterId;
              const cat = categories.find((c) => c.slug === reqItem.categorySlug);
              return (
                <article
                  key={reqItem.id}
                  className="flex flex-col rounded-2xl border border-[#e2e7e0] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-[#eef4ea] px-2.5 py-0.5 font-semibold text-[#184430]">
                      {cat?.shortName ?? 'Campus'}
                    </span>
                    <span className="text-[#6b7d73]">
                      {formatRelativeDate(reqItem.createdAt)}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-[#0b1812]">
                    {reqItem.title}
                  </h2>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#4f6258]">
                    {reqItem.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#eef2ec] pt-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#6b7d73]">
                        Max Budget
                      </p>
                      <p className="font-mono text-base font-bold text-[#0b1812]">
                        {reqItem.maxBudgetInr === 0
                          ? 'Free / Any'
                          : formatInr(reqItem.maxBudgetInr)}
                      </p>
                    </div>

                    {isMine ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(reqItem.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isAuthenticated) {
                            navigate('/login', {state: {from: '/requests'}});
                            return;
                          }
                          setRespondTarget(reqItem);
                          setRespondMessage(
                            `Hi ${reqItem.requester?.name?.split(' ')[0] ?? 'there'}, I saw your request "${reqItem.title}" on Santheza and I have one available!`
                          );
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19382a] cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[#a3e635]" />
                        I Have This
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Post a Wanted Request"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
              What are you looking for? *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Engineering Mathematics 3 textbook"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Category
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3 py-2.5 text-sm outline-none focus:border-[#0b1812]"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Max Budget (INR) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. 250"
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0b1812]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
              Details *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mention edition, condition preference, or when you need it by..."
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#0b1812] px-5 py-2 text-xs font-bold text-white"
            >
              {submitting ? 'Posting...' : 'Post Request'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(respondTarget)}
        onClose={() => setRespondTarget(null)}
        title={`Respond to ${respondTarget?.requester?.name ?? 'Student'}`}
      >
        <form onSubmit={handleRespond} className="space-y-4">
          <p className="text-xs text-[#54685d]">
            Request: <strong>{respondTarget?.title}</strong>
          </p>
          <textarea
            rows={4}
            required
            value={respondMessage}
            onChange={(e) => setRespondMessage(e.target.value)}
            className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] p-3 text-sm outline-none focus:border-[#0b1812]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRespondTarget(null)}
              className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0b1812] px-5 py-2 text-xs font-bold text-white"
            >
              Send & Open Chat
            </button>
          </div>
        </form>
      </Modal>
    </section>
    </>
  );
}
