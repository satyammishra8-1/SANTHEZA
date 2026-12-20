import {Check, Copy, ExternalLink, MessageSquare} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {Button} from '@/src/components/ui/Button';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import type {PaymentMethod, Product, SellerProfile} from '@/src/types/marketplace';
import {buildWhatsAppLink, formatInr} from '@/src/utils/format';

interface ContactSellerModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
  seller: SellerProfile;
  initialTab?: 'whatsapp' | 'enquiry';
}

export function ContactSellerModal({
  open,
  onClose,
  product,
  seller,
  initialTab = 'enquiry',
}: ContactSellerModalProps) {
  const {submitEnquiry} = useMarketplace();
  const [tab, setTab] = useState<'enquiry' | 'whatsapp'>(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [preferredPayment, setPreferredPayment] = useState<PaymentMethod>(
    product.preferredPayments[0] ?? 'UPI'
  );
  const [message, setMessage] = useState(
    `Hi ${seller.name.split(' ')[0]}, I saw "${product.title}" (${formatInr(
      product.priceInr
    )}) on Santheza. Is it still available for pickup at ${product.pickupPoint}?`
  );
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const whatsappText = `Hi ${seller.name.split(' ')[0]}, I'm interested in "${product.title}" listed at ${formatInr(
    product.priceInr
  )} on Santheza (GCEM). Is it still available?`;
  const whatsappUrl = buildWhatsAppLink(seller.whatsappNumber, whatsappText);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!buyerName.trim() || !buyerContact.trim() || !message.trim()) {
      setError('Please complete your name, phone or email, and message.');
      return;
    }
    setError('');
    submitEnquiry({
      productId: product.id,
      productTitle: product.title,
      buyerName: buyerName.trim(),
      buyerContact: buyerContact.trim(),
      message: message.trim(),
      preferredPayment,
    });
    setSubmitted(true);
  }

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleResetAndClose() {
    setSubmitted(false);
    setError('');
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleResetAndClose}
      title={`Contact ${seller.name}`}
      description={`${product.title} · ${formatInr(product.priceInr)}`}
    >
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-md bg-[#efede7] p-1">
        <button
          type="button"
          onClick={() => setTab('enquiry')}
          className={`min-h-[38px] rounded px-3 text-sm font-medium transition-colors cursor-pointer ${
            tab === 'enquiry'
              ? 'bg-white text-[#111315] shadow-sm'
              : 'text-[#525860] hover:text-[#111315]'
          }`}
        >
          Santheza Enquiry
        </button>
        <button
          type="button"
          onClick={() => setTab('whatsapp')}
          className={`min-h-[38px] rounded px-3 text-sm font-medium transition-colors cursor-pointer ${
            tab === 'whatsapp'
              ? 'bg-white text-[#111315] shadow-sm'
              : 'text-[#525860] hover:text-[#111315]'
          }`}
        >
          WhatsApp
        </button>
      </div>

      {tab === 'enquiry' ? (
        submitted ? (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#e8f0ec] text-[#164e3b]">
              <Check className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-display text-lg font-semibold text-[#111315]">
                Enquiry saved locally
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#525860]">
                Your enquiry for <span className="font-medium text-[#111315]">{product.title}</span>{' '}
                is stored in this preview browser session. Full live messaging inbox and student
                sign-in arrive in the next milestone.
              </p>
            </div>
            <Button onClick={handleResetAndClose}>Done</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="buyer-name"
                  className="block text-xs font-semibold text-[#111315]"
                >
                  Your name
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  value={buyerName}
                  onChange={(event) => setBuyerName(event.target.value)}
                  placeholder="e.g. Rohan M"
                  className="mt-1 h-10 w-full rounded-md border border-[#d8d4ca] px-3 text-sm text-[#111315] focus:border-[#164e3b] focus:outline-none focus:ring-2 focus:ring-[#164e3b]/20"
                />
              </div>
              <div>
                <label
                  htmlFor="buyer-contact"
                  className="block text-xs font-semibold text-[#111315]"
                >
                  Phone or email
                </label>
                <input
                  id="buyer-contact"
                  type="text"
                  value={buyerContact}
                  onChange={(event) => setBuyerContact(event.target.value)}
                  placeholder="e.g. 98xxxxxx00"
                  className="mt-1 h-10 w-full rounded-md border border-[#d8d4ca] px-3 text-sm text-[#111315] focus:border-[#164e3b] focus:outline-none focus:ring-2 focus:ring-[#164e3b]/20"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#111315]">
                Preferred direct payment
              </span>
              <div className="mt-1.5 flex items-center gap-3">
                {product.preferredPayments.map((method) => (
                  <label
                    key={method}
                    className="flex cursor-pointer items-center gap-2 text-sm text-[#111315]"
                  >
                    <input
                      type="radio"
                      name="preferred-payment"
                      checked={preferredPayment === method}
                      onChange={() => setPreferredPayment(method)}
                      className="accent-[#164e3b]"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="enquiry-message"
                className="block text-xs font-semibold text-[#111315]"
              >
                Message
              </label>
              <textarea
                id="enquiry-message"
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="mt-1 w-full rounded-md border border-[#d8d4ca] p-3 text-sm leading-relaxed text-[#111315] focus:border-[#164e3b] focus:outline-none focus:ring-2 focus:ring-[#164e3b]/20"
              />
            </div>

            {error && (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            )}

            <p className="text-xs leading-relaxed text-[#525860]">
              Santheza never holds money or charges commission. Always inspect items in person
              on campus before transferring via UPI or cash.
            </p>

            <div className="flex items-center justify-end gap-3 border-t border-[#e4e1d9] pt-4">
              <Button variant="outline" onClick={handleResetAndClose}>
                Cancel
              </Button>
              <Button type="submit">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Send Enquiry</span>
              </Button>
            </div>
          </form>
        )
      ) : (
        <div className="space-y-4">
          <div className="rounded-md border border-[#e4e1d9] bg-[#f8f7f4] p-4">
            <p className="text-xs font-semibold text-[#525860]">
              Pre-filled WhatsApp message
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#111315]">
              {whatsappText}
            </p>
            <p className="mt-3 font-mono text-xs text-[#525860] tabular-nums">
              Demo contact: +91 {seller.whatsappNumber}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-end">
            <Button variant="outline" onClick={handleCopyMessage}>
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#164e3b]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Message</span>
                </>
              )}
            </Button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#164e3b] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0f3b2c]"
            >
              <span>Open WhatsApp</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </Modal>
  );
}
