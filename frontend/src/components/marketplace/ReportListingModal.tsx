import {Flag} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {Button} from '@/src/components/ui/Button';
import {Modal} from '@/src/components/ui/Modal';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import type {ApiListing} from '@/src/types/api';

interface ReportListingModalProps {
  open: boolean;
  onClose: () => void;
  product: ApiListing;
}

const REPORT_REASONS = [
  'Prohibited or unsafe item',
  'Misleading description or price',
  'Suspected scam or duplicate',
  'Inappropriate content',
  'Other',
];

export function ReportListingModal({
  open,
  onClose,
  product,
}: ReportListingModalProps) {
  const {submitReport} = useMarketplace();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!details.trim() || details.trim().length < 5) {
      setError('Please describe why you are reporting this listing.');
      return;
    }
    setSubmitting(true);
    const ok = await submitReport({
      targetType: 'listing',
      targetId: product.id,
      targetLabel: product.title,
      reason,
      details: details.trim(),
    });
    setSubmitting(false);
    if (ok) {
      setDetails('');
      setError('');
      onClose();
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report listing"
      description={product.title}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="report-reason"
            className="block text-xs font-semibold text-[#111315]"
          >
            Reason
          </label>
          <select
            id="report-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[#d8d4ca] bg-white px-3 text-sm text-[#111315] focus:border-[#164e3b] focus:outline-none"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="report-details"
            className="block text-xs font-semibold text-[#111315]"
          >
            Details
          </label>
          <textarea
            id="report-details"
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share specific details so campus moderators can review..."
            className="mt-1 w-full rounded-md border border-[#d8d4ca] p-3 text-sm text-[#111315] focus:border-[#164e3b] focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2.5 border-t border-[#e4e1d9] pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            <Flag className="h-4 w-4" />
            <span>{submitting ? 'Submitting...' : 'Submit Report'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
