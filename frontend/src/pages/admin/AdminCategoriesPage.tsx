import {useEffect, useState, type FormEvent} from 'react';
import {Edit3, PlusCircle, Power} from 'lucide-react';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiCategory} from '@/src/types/api';

export function AdminCategoriesPage() {
  useDocumentTitle('Manage Categories — Santheza Admin');
  const {catalogVersion, refreshAll, showToast} = useMarketplace();

  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApiCategory | null>(null);
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{categories: ApiCategory[]}>('/api/admin/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => setCategories([]));
  }, [catalogVersion]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setShortName('');
    setDescription('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat: ApiCategory) => {
    setEditing(cat);
    setName(cat.name);
    setShortName(cat.shortName);
    setDescription(cat.description);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      if (editing) {
        await apiRequest(`/api/admin/categories/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: name.trim(),
            shortName: shortName.trim() || name.trim(),
            description: description.trim(),
          }),
        });
        showToast('Category updated.');
      } else {
        await apiRequest('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            shortName: shortName.trim() || name.trim(),
            description: description.trim() || 'Campus marketplace category.',
          }),
        });
        showToast('Category created.');
      }
      setModalOpen(false);
      refreshAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save.');
    }
  };

  const handleToggle = async (cat: ApiCategory) => {
    try {
      await apiRequest(`/api/admin/categories/${cat.id}`, {
        method: 'PATCH',
        body: JSON.stringify({active: !cat.active}),
      });
      refreshAll();
      showToast(
        `${cat.shortName} ${!cat.active ? 'activated' : 'deactivated'}.`
      );
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Toggle failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
            Marketplace Categories
          </h1>
          <p className="mt-1 text-sm text-[#5b6e64]">
            Manage active categories across Explore and listing creation.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19382a] cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 text-[#a3e635]" />
          Add Category
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className={`rounded-2xl border p-5 ${
              cat.active
                ? 'border-[#0b1812]/10 bg-white'
                : 'border-dashed border-slate-300 bg-slate-50 opacity-80'
            }`}
          >
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                cat.active
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {cat.active ? 'Active' : 'Inactive'}
            </span>
            <h3 className="mt-2 font-display text-lg font-bold text-[#0b1812]">
              {cat.name}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#54685d]">
              {cat.description}
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-[#0b1812]/8 pt-4">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#0b1812]/15 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => void handleToggle(cat)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#0b1812]/15 py-2 text-xs font-semibold text-[#4c5e54] hover:bg-[#f2f6ef] cursor-pointer"
              >
                <Power className="h-3.5 w-3.5" />
                {cat.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Full Category Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Short Label
            </label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div className="flex justify-end gap-2">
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
              {editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
