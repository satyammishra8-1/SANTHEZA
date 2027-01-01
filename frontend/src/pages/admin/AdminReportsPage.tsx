import {useMemo, useState} from 'react';
import {CheckCircle2, Flag, Trash2} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {adminService} from '@/src/services/adminService';
import {formatRelativeDate} from '@/src/utils/format';

export function AdminReportsPage() {
  useDocumentTitle('Reports & Moderation — Santheza Admin');
  const {user: admin} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'reviewed' | 'dismissed'>('all');
  const [notes, setNotes] = useState<Record<string, string>>({});

  const reports = useMemo(() => {
    void catalogVersion;
    const all = adminService.getReports();
    return statusFilter === 'all'
      ? all
      : all.filter((r) => r.status === statusFilter);
  }, [catalogVersion, statusFilter]);

  const handleDismiss = (reportId: string) => {
    if (!admin) return;
    adminService.dismissReport(
      reportId,
      notes[reportId] ?? 'Reviewed — no violation found.',
      admin
    );
    refreshAll();
    showToast('Report dismissed.');
  };

  const handleRemoveListing = (reportId: string) => {
    if (!admin) return;
    adminService.removeListingFromReport(
      reportId,
      notes[reportId] ?? 'Removed following student report.',
      admin
    );
    refreshAll();
    showToast('Listing removed and report resolved.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Reported Listings & Users
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Triage student reports, dismiss false flags, or remove violating
          listings with an audit note.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'reviewed', 'dismissed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
              statusFilter === tab
                ? 'bg-[#0b1812] text-white'
                : 'border border-[#0b1812]/12 bg-white text-[#4c5e54]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0b1812]/15 bg-white p-14 text-center">
            <Flag className="mx-auto h-8 w-8 text-[#9cb0a5]" />
            <p className="mt-3 font-display text-base font-bold text-[#0b1812]">
              No {statusFilter === 'all' ? '' : statusFilter} reports
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl border border-[#0b1812]/10 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      report.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : report.status === 'reviewed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {report.status}
                  </span>
                  <span className="rounded-full bg-[#eef4ea] px-2.5 py-0.5 text-[11px] font-semibold text-[#184430]">
                    {report.targetType === 'user' ? 'User Report' : 'Listing Report'}
                  </span>
                  <span className="text-xs font-semibold text-rose-700">
                    {report.reason}
                  </span>
                </div>
                <span className="text-[11px] text-[#73867c]">
                  {formatRelativeDate(report.createdAt)}
                </span>
              </div>

              <h3 className="mt-2 font-display text-base font-bold text-[#0b1812]">
                {report.productTitle}
              </h3>
              <p className="mt-1 text-xs text-[#4c5e54]">
                Reported by:{' '}
                <strong>{report.reporterName ?? 'Campus Visitor'}</strong>
              </p>
              <p className="mt-1.5 rounded-xl bg-[#f6f8f4] p-3 text-xs text-[#3b4e44]">
                {report.details}
              </p>

              {report.adminNote && (
                <p className="mt-2 text-xs font-medium text-[#1b4d37]">
                  Resolution note: {report.adminNote}
                </p>
              )}

              {report.status === 'pending' && (
                <div className="mt-4 flex flex-col gap-2 border-t border-[#0b1812]/8 pt-4 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={notes[report.id] ?? ''}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [report.id]: e.target.value,
                      }))
                    }
                    placeholder="Add moderation note..."
                    className="flex-1 rounded-xl border border-[#0b1812]/12 bg-[#fafcfa] px-3.5 py-2 text-xs outline-none focus:border-[#0b1812]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDismiss(report.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Dismiss
                    </button>
                    {report.targetType !== 'user' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveListing(report.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Listing
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
