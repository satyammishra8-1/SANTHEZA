import {useEffect, useState, type ChangeEvent, type FormEvent} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Gift,
  ImagePlus,
  X,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  GCEM_DEPARTMENTS,
  MAX_IMAGE_SIZE_BYTES,
  MAX_LISTING_IMAGES,
  SEMESTERS,
} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiListing} from '@/src/types/api';
import type {
  Department,
  ProductCondition,
  Semester,
} from '@/src/types/marketplace';
import {formatSemester} from '@/src/utils/format';

const CONDITIONS: ProductCondition[] = [
  'Like New',
  'Good',
  'Fair',
  'Heavily Used',
];

export function ListingFormPage() {
  const {id} = useParams();
  const isEditing = Boolean(id);
  useDocumentTitle(
    isEditing ? 'Edit Listing — Santheza' : 'Create Listing — Santheza'
  );

  const navigate = useNavigate();
  const {user} = useAuth();
  const {categories, refreshAll, showToast} = useMarketplace();

  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState(
    categories[0]?.slug ?? 'books-study'
  );
  const [isFree, setIsFree] = useState(false);
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Good');
  const [description, setDescription] = useState('');
  const [pickupPoint, setPickupPoint] = useState('Central Library Portico');
  const [negotiable, setNegotiable] = useState(true);
  const [department, setDepartment] = useState<Department | ''>('');
  const [semester, setSemester] = useState<Semester | ''>('');

  const [existingImages, setExistingImages] = useState<
    Array<{url: string; publicId?: string}>
  >([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [blockedEdit, setBlockedEdit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!categories.length) return;
    setCategorySlug((prev) => prev || categories[0].slug);
  }, [categories]);

  useEffect(() => {
    if (!isEditing || !id) return;
    apiRequest<{listing: ApiListing}>(`/api/listings/${id}`)
      .then((res) => {
        const existing = res.listing;
        if (user && existing.sellerId !== user.id) {
          setBlockedEdit(true);
          setError('You can only edit your own listings.');
          return;
        }
        setTitle(existing.title);
        setCategorySlug(existing.categorySlug);
        setIsFree(existing.isFree || existing.priceInr === 0);
        setPrice(String(existing.priceInr));
        setOriginalPrice(
          existing.originalPriceInr ? String(existing.originalPriceInr) : ''
        );
        setCondition(existing.condition);
        setDescription(existing.description);
        setPickupPoint(existing.pickupPoint);
        setNegotiable(Boolean(existing.negotiable));
        setDepartment((existing.department as Department) ?? '');
        setSemester((existing.semester as Semester) ?? '');
        setExistingImages(existing.images ?? []);
      })
      .catch(() => {
        setBlockedEdit(true);
        setError('Listing not found.');
      });
  }, [isEditing, id, user]);

  const totalImages = existingImages.length + newFiles.length;

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    if (totalImages + files.length > MAX_LISTING_IMAGES) {
      setError(`You can upload up to ${MAX_LISTING_IMAGES} images per listing.`);
      return;
    }

    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Only JPG, PNG, or WebP images are supported.');
        return;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 2 MB image size limit.`);
        return;
      }
    }

    setError('');
    setNewFiles((prev) => [...prev, ...files]);
    setNewPreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
    e.target.value = '';
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (blockedEdit) return;

    setError('');
    if (title.trim().length < 3) {
      setError('Title should be at least 3 characters long.');
      return;
    }
    const priceNum = isFree ? 0 : Number(price);
    if (!isFree && (!Number.isFinite(priceNum) || priceNum <= 0)) {
      setError('Please enter a valid selling price in INR, or mark as Free.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please write a brief description (at least 10 characters).');
      return;
    }
    if (!pickupPoint.trim()) {
      setError('Please specify a GCEM campus pickup point.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('categorySlug', categorySlug);
      formData.append('isFree', String(isFree));
      formData.append('priceInr', String(isFree ? 0 : Math.round(priceNum)));
      if (!isFree && originalPrice && Number(originalPrice) > priceNum) {
        formData.append('originalPriceInr', String(Math.round(Number(originalPrice))));
      }
      formData.append('condition', condition);
      formData.append('description', description.trim());
      formData.append('pickupPoint', pickupPoint.trim());
      formData.append('negotiable', String(isFree ? false : negotiable));
      if (department) formData.append('department', department);
      if (semester) formData.append('semester', String(semester));
      for (const file of newFiles) {
        formData.append('images', file);
      }

      if (isEditing && id) {
        formData.append('existingImages', JSON.stringify(existingImages));
        await apiRequest(`/api/listings/${id}`, {
          method: 'PATCH',
          body: formData,
        });
        refreshAll();
        showToast('Listing updated.');
        navigate('/dashboard/listings');
      } else {
        const res = await apiRequest<{listing: ApiListing}>('/api/listings', {
          method: 'POST',
          body: formData,
        });
        refreshAll();
        showToast(`"${res.listing.title}" is now live!`);
        navigate(`/product/${res.listing.id}`);
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to save listing.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/dashboard/listings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4c5e54] hover:text-[#0b1812]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Listings
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          {isEditing ? 'Edit Listing' : 'Create a Campus Listing'}
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          List an item for sale or give it away for free to fellow GCEM students.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!blockedEdit && (
        <form
          onSubmit={handlePublish}
          className="space-y-5 rounded-3xl border border-[#0b1812]/10 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Item Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Casio fx-991EX Scientific Calculator"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                Category *
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                Condition *
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ProductCondition)}
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-[#0b1812]/10 bg-[#f6f9f4] p-4">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => {
                  setIsFree(e.target.checked);
                  if (e.target.checked) setPrice('0');
                }}
                className="h-4 w-4 rounded accent-[#14533c]"
              />
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0b1812]">
                <Gift className="h-4 w-4 text-[#14533c]" />
                Free Giveaway (₹0) — give this item away for free
              </span>
            </label>
          </div>

          {!isFree && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                  Selling Price (INR) *
                </label>
                <input
                  type="number"
                  min={1}
                  required={!isFree}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 850"
                  className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 font-mono text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                  Original Retail Price (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="e.g. 1495"
                  className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 font-mono text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
                />
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Department (optional)
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as Department | '')}
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
              >
                <option value="">All departments</option>
                {GCEM_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {DEPARTMENT_LABELS[dept]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#2e4037]">
                Semester (optional)
              </label>
              <select
                value={semester === '' ? '' : String(semester)}
                onChange={(e) =>
                  setSemester(
                    e.target.value === ''
                      ? ''
                      : (Number(e.target.value) as Semester)
                  )
                }
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
              >
                <option value="">All semesters</option>
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    {formatSemester(sem)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mention age, usage, included accessories, and any wear honestly."
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Campus Pickup Point *
            </label>
            <input
              type="text"
              required
              value={pickupPoint}
              onChange={(e) => setPickupPoint(e.target.value)}
              placeholder="Central Library Portico"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
            />
          </div>

          {!isFree && (
            <label className="flex items-center gap-2.5 text-sm font-medium text-[#2e4037]">
              <input
                type="checkbox"
                checked={negotiable}
                onChange={(e) => setNegotiable(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0b1812]"
              />
              Open to polite price offers from students
            </label>
          )}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#2e4037]">
                Product Photos ({totalImages}/{MAX_LISTING_IMAGES})
              </label>
              <span className="text-[11px] text-[#6b7d73]">
                JPG, PNG, WebP · Max 2 MB each
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {existingImages.map((img, idx) => (
                <div
                  key={img.url + idx}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#0b1812]/12 bg-[#eef2ea]"
                >
                  <img
                    src={img.url}
                    alt={`Existing ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setExistingImages((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                    aria-label="Remove photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {newPreviews.map((src, idx) => (
                <div
                  key={src}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#0b1812]/12 bg-[#eef2ea]"
                >
                  <img
                    src={src}
                    alt={`Upload ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setNewFiles((prev) => prev.filter((_, i) => i !== idx));
                      setNewPreviews((prev) =>
                        prev.filter((_, i) => i !== idx)
                      );
                    }}
                    className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                    aria-label="Remove photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {totalImages < MAX_LISTING_IMAGES && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#0b1812]/25 bg-[#f7faf5] text-[#4c5e54] transition hover:border-[#0b1812] hover:text-[#0b1812]">
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-[11px] font-semibold">Add Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#0b1812]/8 pt-5">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#19382a] disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Publish Listing'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
