import {useEffect, useState, type ChangeEvent, type FormEvent} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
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
import {productService} from '@/src/services/productService';
import type {
  Department,
  PaymentMethod,
  ProductCondition,
  Semester,
} from '@/src/types/marketplace';
import {formatInr, formatSemester} from '@/src/utils/format';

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
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Good');
  const [description, setDescription] = useState('');
  const [pickupPoint, setPickupPoint] = useState('Central Library Portico');
  const [preferredPayments, setPreferredPayments] = useState<PaymentMethod[]>([
    'UPI',
    'Cash',
  ]);
  const [negotiable, setNegotiable] = useState(true);
  const [department, setDepartment] = useState<Department | ''>('');
  const [semester, setSemester] = useState<Semester | ''>('');
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    if (!isEditing || !id) return;
    const existing = productService.getProductById(id);
    if (!existing) {
      setError('Listing not found.');
      return;
    }
    if (user && existing.sellerId !== user.id) {
      setError('You can only edit your own listings.');
      return;
    }
    setTitle(existing.title);
    setCategorySlug(existing.categorySlug);
    setPrice(String(existing.priceInr));
    setOriginalPrice(
      existing.originalPriceInr ? String(existing.originalPriceInr) : ''
    );
    setCondition(existing.condition);
    setDescription(existing.description);
    setPickupPoint(existing.pickupPoint);
    setPreferredPayments(existing.preferredPayments);
    setNegotiable(Boolean(existing.negotiable));
    setDepartment(existing.department ?? '');
    setSemester(existing.semester ?? '');
    setImages(existing.media.map((m) => m.src).filter((s): s is string => Boolean(s)));
  }, [isEditing, id, user]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    if (images.length + files.length > MAX_LISTING_IMAGES) {
      setError(`You can upload up to ${MAX_LISTING_IMAGES} images per listing.`);
      return;
    }

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setError('Only image files (JPG, PNG, WebP) are supported.');
        return;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 2 MB image size limit.`);
        return;
      }
    }

    setError('');
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) =>
            prev.length < MAX_LISTING_IMAGES
              ? [...prev, reader.result as string]
              : prev
          );
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const togglePayment = (method: PaymentMethod) => {
    setPreferredPayments((prev) => {
      if (prev.includes(method)) {
        return prev.length > 1 ? prev.filter((m) => m !== method) : prev;
      }
      return [...prev, method];
    });
  };

  const validate = (): boolean => {
    setError('');
    if (title.trim().length < 4) {
      setError('Title should be at least 4 characters long.');
      return false;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError('Please enter a valid selling price in INR.');
      return false;
    }
    if (description.trim().length < 15) {
      setError('Please write a brief description (at least 15 characters).');
      return false;
    }
    if (!pickupPoint.trim()) {
      setError('Please specify a GCEM campus pickup point.');
      return false;
    }
    return true;
  };

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const priceNum = Number(price);
    const origNum = originalPrice ? Number(originalPrice) : undefined;

    if (isEditing && id) {
      productService.updateListing(id, {
        title: title.trim(),
        categorySlug,
        priceInr: priceNum,
        originalPriceInr: origNum && origNum > priceNum ? origNum : undefined,
        condition,
        description: description.trim(),
        pickupPoint: pickupPoint.trim(),
        preferredPayments,
        negotiable,
        department: department || undefined,
        semester: semester || undefined,
        ...(images.length > 0
          ? {
              media: images.map((src, idx) => ({
                id: `m-${Date.now()}-${idx}`,
                label: idx === 0 ? 'Primary photo' : `Photo ${idx + 1}`,
                src,
                tone: '#eaece8',
                alt: title.trim(),
              })),
            }
          : {}),
      });
      refreshAll();
      showToast('Listing updated.');
      navigate('/dashboard/listings');
      return;
    }

    const created = productService.createListing({
      sellerId: user?.id,
      title,
      categorySlug,
      priceInr: priceNum,
      originalPriceInr: origNum && origNum > priceNum ? origNum : undefined,
      condition,
      description,
      pickupPoint,
      preferredPayments,
      negotiable,
      department: department || undefined,
      semester: semester || undefined,
      images,
    });
    refreshAll();
    showToast(`"${created.title}" published for 30 days!`);
    navigate(`/product/${created.id}`);
  };

  const selectedCategory = categories.find((c) => c.slug === categorySlug);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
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
            Listings stay active for 30 days with an expiry reminder at day 25.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (previewMode || validate()) {
              setPreviewMode((prev) => !prev);
            }
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef]"
        >
          <Eye className="h-4 w-4" />
          {previewMode ? 'Back to Edit' : 'Preview'}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {previewMode ? (
        <div className="rounded-3xl border border-[#0b1812]/10 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5b6e64]">
            Preview Before Publishing
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#eef2ea]">
              {images[0] ? (
                <img
                  src={images[0]}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#6b7d73]">
                  Studio placeholder illustration will be used
                </div>
              )}
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#eef4ea] px-3 py-1 text-xs font-semibold text-[#184430]">
                {selectedCategory?.shortName} · {condition}
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#0b1812]">
                {title}
              </h2>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0b1812]">
                {formatInr(Number(price) || 0)}
                {negotiable && (
                  <span className="ml-2 font-sans text-xs font-medium text-[#5b6e64]">
                    Negotiable
                  </span>
                )}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#42554b]">
                {description}
              </p>
              <p className="mt-4 text-xs text-[#5b6e64]">
                Pickup: <strong>{pickupPoint}</strong> · Payment:{' '}
                <strong>{preferredPayments.join(' / ')}</strong>
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#0b1812]/8 pt-5">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="rounded-full border border-[#0b1812]/15 px-5 py-2.5 text-sm font-semibold text-[#0b1812]"
            >
              Keep Editing
            </button>
            <button
              type="button"
              onClick={(e) => handlePublish(e)}
              className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#19382a]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#a3e635]" />
              {isEditing ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </div>
      ) : (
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Casio fx-991EX ClassWiz Scientific Calculator"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                Selling Price (INR) *
              </label>
              <input
                type="number"
                min={1}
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

          {/* Optional GCEM Department & Semester (academic listings) */}
          <div className="rounded-2xl border border-[#0b1812]/10 bg-[#f6f9f4] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#184430]">
                Department & Semester (optional)
              </p>
              <span className="text-[11px] text-[#5b6e64]">
                Helpful for textbooks, notes, manuals & kits. Leave blank for general items.
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="listing-department"
                  className="mb-1 block text-[11px] font-medium text-[#3b4e44]"
                >
                  Department
                </label>
                <select
                  id="listing-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Department | '')}
                  className="w-full rounded-xl border border-[#0b1812]/15 bg-white px-3.5 py-2 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
                >
                  <option value="">Not specific / All departments</option>
                  {GCEM_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {DEPARTMENT_LABELS[dept]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="listing-semester"
                  className="mb-1 block text-[11px] font-medium text-[#3b4e44]"
                >
                  Semester
                </label>
                <select
                  id="listing-semester"
                  value={semester === '' ? '' : String(semester)}
                  onChange={(e) =>
                    setSemester(
                      e.target.value === ''
                        ? ''
                        : (Number(e.target.value) as Semester)
                    )
                  }
                  className="w-full rounded-xl border border-[#0b1812]/15 bg-white px-3.5 py-2 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
                >
                  <option value="">Not specific / All semesters</option>
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {formatSemester(sem)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Description *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mention age, usage, included accessories, and any minor wear honestly."
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                Campus Pickup Point *
              </label>
              <input
                type="text"
                value={pickupPoint}
                onChange={(e) => setPickupPoint(e.target.value)}
                placeholder="Central Library Portico"
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                Accepted Direct Payments
              </label>
              <div className="flex gap-2">
                {(['UPI', 'Cash'] as PaymentMethod[]).map((method) => {
                  const selected = preferredPayments.includes(method);
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => togglePayment(method)}
                      className={`flex-1 rounded-xl border py-2.5 text-sm font-semibold transition ${
                        selected
                          ? 'border-[#0b1812] bg-[#0b1812] text-white'
                          : 'border-[#0b1812]/15 bg-white text-[#4c5e54]'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#2e4037]">
            <input
              type="checkbox"
              checked={negotiable}
              onChange={(e) => setNegotiable(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0b1812]"
            />
            Open to polite price negotiation from students
          </label>

          {/* Multi-image uploader */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#2e4037]">
                Product Photos ({images.length}/{MAX_LISTING_IMAGES})
              </label>
              <span className="text-[11px] text-[#6b7d73]">
                JPG, PNG, WebP · Max 2 MB each
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {images.map((src, idx) => (
                <div
                  key={`${src.slice(0, 24)}-${idx}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-[#0b1812]/12 bg-[#eef2ea]"
                >
                  <img
                    src={src}
                    alt={`Upload ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-rose-600"
                    aria-label="Remove photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {images.length < MAX_LISTING_IMAGES && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#0b1812]/25 bg-[#f7faf5] text-[#4c5e54] transition hover:border-[#0b1812] hover:text-[#0b1812]">
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-[11px] font-semibold">Add Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#0b1812]/8 pt-5">
            <button
              type="button"
              onClick={() => {
                if (validate()) setPreviewMode(true);
              }}
              className="rounded-full border border-[#0b1812]/15 px-5 py-2.5 text-sm font-semibold text-[#0b1812]"
            >
              Preview Listing
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#19382a]"
            >
              {isEditing ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
