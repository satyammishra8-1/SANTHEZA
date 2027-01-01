import {useMemo, useState} from 'react';
import {
  Ban,
  CheckCircle2,
  Eye,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {Modal} from '@/src/components/ui/Modal';
import {adminService} from '@/src/services/adminService';
import {authService} from '@/src/services/authService';
import {notificationService} from '@/src/services/notificationService';
import type {UserAccount} from '@/src/types/marketplace';

export function AdminStudentsPage() {
  useDocumentTitle('Manage Students — Santheza Admin');
  const {user: admin} = useAuth();
  const {catalogVersion, refreshAll, showToast} = useMarketplace();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<UserAccount | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const students = useMemo(() => {
    void catalogVersion;
    return authService.getStudents();
  }, [catalogVersion]);

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.usn.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'suspended'
        ? s.accountStatus === 'suspended'
        : s.verificationStatus === statusFilter);
    return matchesQ && matchesStatus;
  });

  const handleApprove = (student: UserAccount) => {
    if (!admin) return;
    authService.approveStudent(student.id);
    adminService.logAction(admin, {
      action: 'Approved Verification',
      targetType: 'student',
      targetLabel: `${student.name} (${student.usn})`,
      details: 'Verified GCEM student account.',
    });
    notificationService.pushNotification({
      userId: student.id,
      type: 'verification_approved',
      title: 'Your student account is verified!',
      body: 'You can now publish listings, message sellers, and coordinate campus payments.',
      link: '/dashboard',
    });
    setSelected(null);
    refreshAll();
    showToast(`${student.name} approved.`);
  };

  const handleReject = (student: UserAccount) => {
    if (!admin) return;
    const reason =
      rejectReason.trim() ||
      'College ID image was unclear or missing USN validity.';
    authService.rejectStudent(student.id, reason);
    adminService.logAction(admin, {
      action: 'Rejected Verification',
      targetType: 'student',
      targetLabel: `${student.name} (${student.usn})`,
      details: reason,
    });
    notificationService.pushNotification({
      userId: student.id,
      type: 'verification_rejected',
      title: 'Verification requires a re-upload',
      body: reason,
      link: '/dashboard/profile',
    });
    setRejectReason('');
    setSelected(null);
    refreshAll();
    showToast(`${student.name} rejected with reason.`);
  };

  const handleSuspend = (student: UserAccount) => {
    if (!admin) return;
    authService.suspendStudent(student.id);
    adminService.logAction(admin, {
      action: 'Suspended Account',
      targetType: 'student',
      targetLabel: `${student.name} (${student.usn})`,
      details: 'Account temporarily suspended by campus moderation.',
    });
    setSelected(null);
    refreshAll();
    showToast(`${student.name} suspended.`);
  };

  const handleReactivate = (student: UserAccount) => {
    if (!admin) return;
    authService.reactivateStudent(student.id);
    adminService.logAction(admin, {
      action: 'Reactivated Account',
      targetType: 'student',
      targetLabel: `${student.name} (${student.usn})`,
      details: 'Account restored to active status.',
    });
    setSelected(null);
    refreshAll();
    showToast(`${student.name} reactivated.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Student Verification & Accounts
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Review GCEM student ID previews, approve or reject verification
          requests, and manage account suspensions.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#0b1812]/8 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'pending', 'verified', 'rejected', 'suspended'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-[#0b1812] text-white'
                  : 'text-[#4c5e54] hover:bg-[#f2f6ef]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#73867c]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, USN, email..."
            className="w-full rounded-xl border border-[#0b1812]/12 bg-[#f8faf7] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#0b1812]/8 bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[#0b1812]/8 bg-[#fafcfa] text-xs font-semibold uppercase tracking-wider text-[#5b6e64]">
            <tr>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">USN</th>
              <th className="px-5 py-3.5">Department</th>
              <th className="px-5 py-3.5">Verification</th>
              <th className="px-5 py-3.5">Account</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0b1812]/6">
            {filtered.map((student) => (
              <tr key={student.id} className="hover:bg-[#f8faf7]">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#0b1812]">{student.name}</p>
                  <p className="text-xs text-[#64786d]">{student.email}</p>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#2d4137]">
                  {student.usn}
                </td>
                <td className="px-5 py-3.5 text-xs text-[#4c5e54]">
                  {student.department}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      student.verificationStatus === 'verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : student.verificationStatus === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {student.verificationStatus}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      student.accountStatus === 'suspended'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {student.accountStatus}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(student);
                      setRejectReason(student.rejectionReason ?? '');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0b1812]/15 px-3 py-1.5 text-xs font-semibold text-[#0b1812] hover:bg-[#eef4ea]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} (${selected.usn})` : 'Student'}
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#f6f8f4] p-4 text-xs">
              <div>
                <p className="text-[#64786d]">Email</p>
                <p className="font-semibold text-[#0b1812]">{selected.email}</p>
              </div>
              <div>
                <p className="text-[#64786d]">Phone</p>
                <p className="font-semibold text-[#0b1812]">{selected.phone}</p>
              </div>
              <div>
                <p className="text-[#64786d]">Department</p>
                <p className="font-semibold text-[#0b1812]">
                  {selected.department}
                </p>
              </div>
              <div>
                <p className="text-[#64786d]">Year / Area</p>
                <p className="font-semibold text-[#0b1812]">
                  {selected.year} · {selected.hostelOrArea}
                </p>
              </div>
            </div>

            {selected.collegeIdPreview ? (
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#2e4037]">
                  Uploaded College ID Preview
                </p>
                <img
                  src={selected.collegeIdPreview}
                  alt="College ID"
                  className="max-h-48 w-full rounded-xl border border-[#0b1812]/12 object-cover"
                />
              </div>
            ) : (
              <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                No uploaded College ID preview attached (seeded demo profile).
              </p>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
                Rejection Reason (if rejecting)
              </label>
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. USN is blurry; please re-upload clear ID."
                className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2 text-xs outline-none focus:border-[#0b1812]"
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-[#0b1812]/8 pt-4">
              {selected.accountStatus === 'suspended' ? (
                <button
                  type="button"
                  onClick={() => handleReactivate(selected)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reactivate
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSuspend(selected)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <Ban className="h-3.5 w-3.5" />
                  Suspend
                </button>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleReject(selected)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => handleApprove(selected)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#a3e635]" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
