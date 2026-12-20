import {Check, Upload, X} from 'lucide-react';
import {useState, type ChangeEvent, type FormEvent} from 'react';
import {Link} from 'react-router-dom';
import {Button} from '@/src/components/ui/Button';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import type {PaymentMethod, Product, ProductCondition} from '@/src/types/marketplace';
import {formatInr} from '@/src/utils/format';

const CONDITIONS: ProductCondition[] = ['Like New', 'Good', 'Fair', 'Heavily Used'];
const PICKUP_POINTS = [
  'Central Library Portico',
  'Canteen Lawn Seating',
  'Mechanical Block Entrance',
  'CS Block Lobby',
  'Boys Hostel Block A Gate',
  'Main Campus Cycle Stand',
];

export function ListItemModal() {
  const {categories, isListItemOpen, closeListItemModal, publishListing} =
    useMarketplace();

  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? 'books-study');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('Good');
  const [pickupPoint, setPickupPoint] = useState(PICKUP_POINTS[0]);
  const [description, setDescription] = useState('');
  const [payments, setPayments] = useState<PaymentMethod[]>(['UPI', 'Cash']);
  const [negotiable, setNegotiable] = useState(true);
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<Product | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(String(reader.result));
      setError('');
    };
    reader.readAsDataURL(file);
  }

  function togglePayment(method: PaymentMethod) {
    setPayments((prev) => {
      if (prev.includes(method)) {
        return prev.length > 1 ? prev.filter((m) => m !== method) : prev;
      }
      return [...prev, method];
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const numericPrice = Number(price);
    if (!title.trim() || title.trim().length < 4) {
      setError('Please enter a clear product title (at least 4 characters).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid price in INR.');
      return;
    }
    if (!description.trim() || description.trim().length < 12) {
      setError('Please add a brief description (at least 12 characters).');
      return;
    }

    setError('');
    const newItem = publishListing({
      title: title.trim(),
      categorySlug,
      priceInr: Math.round(numericPrice),
      condition,
      description: description.trim(),
      pickupPoint,
      preferredPayments: payments,
      negotiable,
      imageDataUrl,
    });
    setCreated(newItem);
  }

  function handleResetAndClose() {
    setCreated(null);
    setTitle('');
    setPrice('');
    setDescription('');
    setImageDataUrl(undefined);
    setError('');
    closeListItemModal();
  }

  return (
    <Modal
      open={isListItemOpen}
      onClose={handleResetAndClose}
      title="List an item on Santheza"
      description="Publish a mock listing locally to preview how GCEM students sell items. Valid for 30 days."
      maxWidthClass="max-w-xl"
    >
      {created ? (
        <div className="space-y-5 py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e3ece7] text-[#14533c]">
            <Check className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-display-sans text-xl font-bold text-[#0e1a16]">
              Listing published to preview
            </h4>
            <p className="mt-2 text-sm text-[#515b57]">
              <span className="font-semibold text-[#0e1a16]">{created.title}</span> (
              <span className="font-mono">{formatInr(created.priceInr)}</span>) is now live
              across the Explore catalogue and Trending section in this browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/product/${created.id}`}
              onClick={handleResetAndClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#0e1a16] px-5 text-sm font-medium text-[#f4f1ea] hover:bg-[#14533c]"
            >
              View Listing
            </Link>
            <Button variant="outline" onClick={handleResetAndClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="list-title" className="block text-xs font-semibold text-[#0e1a16]">
              Product title
            </label>
            <input
              id="list-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Casio fx-991EX Scientific Calculator"
              className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-3 text-sm text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="list-category" className="block text-xs font-semibold text-[#0e1a16]">
                Category
              </label>
              <select
                id="list-category"
                value={categorySlug}
                onChange={(event) => setCategorySlug(event.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-2.5 text-sm text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="list-price" className="block text-xs font-semibold text-[#0e1a16]">
                Price (INR)
              </label>
              <input
                id="list-price"
                type="number"
                min={1}
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="₹ 850"
                className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-3 font-mono text-sm text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="list-condition" className="block text-xs font-semibold text-[#0e1a16]">
                Condition
              </label>
              <select
                id="list-condition"
                value={condition}
                onChange={(event) => setCondition(event.target.value as ProductCondition)}
                className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-2.5 text-sm text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20"
              >
                {CONDITIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="list-pickup" className="block text-xs font-semibold text-[#0e1a16]">
              Campus pickup point
            </label>
            <select
              id="list-pickup"
              value={pickupPoint}
              onChange={(event) => setPickupPoint(event.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[#d6d1c5] bg-white px-3 text-sm text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20"
            >
              {PICKUP_POINTS.map((point) => (
                <option key={point} value={point}>
                  {point}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="list-description" className="block text-xs font-semibold text-[#0e1a16]">
              Description
            </label>
            <textarea
              id="list-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Include age, wear details, accessories included, and best time to inspect..."
              className="mt-1 w-full rounded-md border border-[#d6d1c5] bg-white p-3 text-sm text-[#101614] focus:border-[#14533c] focus:outline-none focus:ring-2 focus:ring-[#14533c]/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-sm text-[#101614]">
              <span className="text-xs font-semibold text-[#0e1a16]">Accept:</span>
              {(['UPI', 'Cash'] as PaymentMethod[]).map((method) => (
                <label key={method} className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={payments.includes(method)}
                    onChange={() => togglePayment(method)}
                    className="h-4 w-4 accent-[#14533c]"
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 text-sm text-[#101614]">
              <input
                type="checkbox"
                checked={negotiable}
                onChange={(event) => setNegotiable(event.target.checked)}
                className="h-4 w-4 accent-[#14533c]"
              />
              <span>Negotiable</span>
            </label>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#0e1a16]">
              Photo (optional)
            </span>
            {imageDataUrl ? (
              <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-[#ded9ce] bg-white p-2">
                <img
                  src={imageDataUrl}
                  alt="Preview"
                  className="h-14 w-20 rounded object-cover"
                />
                <span className="flex-1 truncate text-xs text-[#515b57]">
                  Photo attached
                </span>
                <button
                  type="button"
                  onClick={() => setImageDataUrl(undefined)}
                  className="rounded p-1.5 text-[#515b57] hover:bg-[#ebe7de] hover:text-[#101614] cursor-pointer"
                  aria-label="Remove photo"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#cfc9bc] bg-white px-4 py-3 text-xs font-medium text-[#515b57] transition-colors hover:border-[#14533c] hover:text-[#14533c]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload product photo (or use clean studio placeholder)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#ded9ce] pt-4">
            <Button variant="outline" onClick={handleResetAndClose}>
              Cancel
            </Button>
            <Button type="submit">Publish Listing</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
