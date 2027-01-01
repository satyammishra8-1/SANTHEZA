import {Check} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {Button} from '@/src/components/ui/Button';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import type {Product, ReportReason} from '@/src/types/marketplace';

const REASONS: ReportReason[] = [
  'Prohibited or unsafe item',
  'Misleading description or price',
  'Suspected scam or duplicate',
  'Inappropriate content',
  'Other',
];

interface ReportListingModalProps {
  open: boolean;
  onClose: () => void;
  product: Product;
}

export function ReportListingModal({open, onClose, product}: ReportListingModalProps) {
  const {submitReport} = useMarketplace();
  const [reason, setReason] = useState<ReportReason>(REASONS[1]);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submitReport({
      productId: product.id,
      productTitle: product.title,
      reason,
      details: details.trim(),
    });
    setSubmitted(true);
  }

  function handleClose() {
    setSubmitted(false);
    setDetails('');
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Report listing"
      description={`Flag "${product.title}" for GCEM moderation review.`}
    >
      {submitted ? (
        <div className="space-y-4 py-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#e8f0ec] text-[#164e3b]">
            <Check className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-display text-lg font-semibold text-[#111315]">
              Report recorded
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#525860]">
              Thank you for helping keep Santheza trustworthy for GCEM students. This
              report is stored locally and will feed into the Admin Moderation queue.
            </p>
          </div>
          <Button onClick={handleClose}>Close</Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-[#111315]">
              Reason for reporting
            </legend>
            {REASONS.map((option) => (
              <label
                key={option}
                className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-md border border-[#e4e1d9] px-3 text-sm text-[#111315] hover:bg-[#f8f7f4]"
              >
                <input
                  type="radio"
                  name="report-reason"
                  checked={reason === option}
                  onChange={() => setReason(option)}
                  className="accent-[#164e3b]"
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>

          <div>
            <label
              htmlFor="report-details"
              className="block text-xs font-semibold text-[#111315]"
            >
              Additional details (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Share any context that helps moderators review this listing..."
              className="mt-1 w-full rounded-md border border-[#d8d4ca] p-3 text-sm text-[#111315] focus:border-[#164e3b] focus:outline-none focus:ring-2 focus:ring-[#164e3b]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#e4e1d9] pt-4">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
