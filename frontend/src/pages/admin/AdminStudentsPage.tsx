import {useEffect, useState} from 'react';
import {Ban, RotateCcw, Search} from 'lucide-react';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import type {ApiUser} from '@/src/types/api';

export function AdminStudentsPage() {
  useDocumentTitle('Manage Students — Santheza Admin');
  const {catalogVersion, refreshAll, showToast} = useMarketplace();
  const [students, setStudents] = useState<ApiUser[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>(
    'all'
  );

  useEffect(() => {
    apiRequest<{students: ApiUser[]}>('/api/admin/students')
      .then((res) => setStudents(res.students))
      .catch(() => setStudents([]));
  }, [catalogVersion]);

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.usn.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' || s.accountStatus === statusFilter;
    return matchesQ && matchesStatus;
  });

  const handleStatusChange = async (
    student: ApiUser,
    accountStatus: 'active' | 'suspended'
  ) => {
    try {
      await apiRequest(`/api/admin/students/${student.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({accountStatus}),
      });
      refreshAll();
      showToast(
        accountStatus === 'suspended'
          ? `${student.name} suspended.`
          : `${student.name} reactivated.`
      );
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Action failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Student Accounts
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Manage registered student accounts and suspend or reactivate accounts
          when policy violations occur.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#0b1812]/8 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(['all', 'active', 'suspended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition cursor-pointer ${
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
            placeholder="Search name, email, USN..."
            className="w-full rounded-xl border border-[#0b1812]/12 bg-[#f8faf7] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#0b1812]/8 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[#0b1812]/8 bg-[#fafcfa] text-xs font-semibold uppercase tracking-wider text-[#5b6e64]">
            <tr>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Department</th>
              <th className="px-5 py-3.5">Sales</th>
              <th className="px-5 py-3.5">Status</th>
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
                <td className="px-5 py-3.5 text-xs text-[#4c5e54]">
                  {student.department || '—'}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#0b1812]">
                  {student.completedSalesCount}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      student.accountStatus === 'suspended'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {student.accountStatus}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  {student.accountStatus === 'suspended' ? (
                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusChange(student, 'active')
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reactivate
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusChange(student, 'suspended')
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Suspend
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
