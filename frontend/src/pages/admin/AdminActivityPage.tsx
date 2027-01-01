import {useEffect, useState} from 'react';
import {Activity} from 'lucide-react';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {apiRequest} from '@/src/services/apiClient';
import {formatRelativeDate} from '@/src/utils/format';

interface LogEntry {
  id: string;
  adminName: string;
  action: string;
  targetType: string;
  targetLabel: string;
  details: string;
  createdAt: string;
}

export function AdminActivityPage() {
  useDocumentTitle('Admin Activity Log — Santheza');
  const {catalogVersion} = useMarketplace();
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    apiRequest<{logs: LogEntry[]}>('/api/admin/logs')
      .then((res) => setLogs(res.logs))
      .catch(() => setLogs([]));
  }, [catalogVersion]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Moderation Activity Log
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Chronological audit trail of listing removals, account suspensions,
          reports, and category updates.
        </p>
      </div>

      <div className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
        {logs.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#5b6e64]">
            No moderation actions recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-[#0b1812]/6">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef4ea] text-[#0b1812]">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#0b1812]">
                        {log.action}
                      </p>
                      <span className="rounded-full bg-[#f0f4ed] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#3b5245]">
                        {log.targetType}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#1b4d37]">
                      {log.targetLabel}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5b6e64]">{log.details}</p>
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs font-medium text-[#0b1812]">
                    {log.adminName}
                  </p>
                  <p className="text-[11px] text-[#73867c]">
                    {formatRelativeDate(log.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
