import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  ClipboardList,
  Flag,
  Handshake,
  MessageSquare,
  Package,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {apiRequest} from '@/src/services/apiClient';
import {formatRelativeDate} from '@/src/utils/format';

interface OverviewResponse {
  stats: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    totalListings: number;
    activeListings: number;
    reservedListings: number;
    soldListings: number;
    removedListings: number;
    reportedListings: number;
    totalConversations: number;
    totalMessages: number;
    totalOffers: number;
    acceptedOffers: number;
    totalTransactions: number;
    completedTransactions: number;
    pendingReports: number;
    resolvedReports: number;
    openRequests: number;
    categoryData: Array<{
      name: string;
      active: number;
      sold: number;
      reserved: number;
    }>;
  };
  logs: Array<{
    id: string;
    adminName: string;
    action: string;
    targetType: string;
    targetLabel: string;
    details: string;
    createdAt: string;
  }>;
}

export function AdminOverviewPage() {
  useDocumentTitle('Super-Admin Overview — Santheza');
  const {catalogVersion} = useMarketplace();
  const [data, setData] = useState<OverviewResponse | null>(null);

  useEffect(() => {
    apiRequest<OverviewResponse>('/api/admin/overview')
      .then(setData)
      .catch(() => {});
  }, [catalogVersion]);

  if (!data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

  const {stats, logs} = data;

  const kpis = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      sub: `${stats.activeUsers} active · ${stats.suspendedUsers} suspended`,
      icon: Users,
      to: '/admin/students',
    },
    {
      label: 'Listings',
      value: stats.totalListings,
      sub: `${stats.activeListings} active · ${stats.soldListings} sold · ${stats.removedListings} removed`,
      icon: Package,
      to: '/admin/products',
    },
    {
      label: 'Conversations & Chat',
      value: stats.totalConversations,
      sub: `${stats.totalMessages} total messages`,
      icon: MessageSquare,
      to: '/admin/activity',
    },
    {
      label: 'Offers & Transactions',
      value: stats.totalOffers,
      sub: `${stats.acceptedOffers} accepted · ${stats.totalTransactions} handovers`,
      icon: Handshake,
      to: '/admin/activity',
    },
    {
      label: 'Completed Handovers',
      value: stats.completedTransactions,
      sub: `${stats.openRequests} open wanted requests`,
      icon: CheckCircle2,
      to: '/admin/products',
    },
    {
      label: 'Reports Queue',
      value: stats.pendingReports,
      sub: `${stats.resolvedReports} resolved · ${stats.reportedListings} reported listings`,
      icon: Flag,
      to: '/admin/reports',
      highlight: stats.pendingReports > 0,
    },
    {
      label: 'Open Wanted Requests',
      value: stats.openRequests,
      sub: 'Live buyer demand',
      icon: ClipboardList,
      to: '/requests',
    },
    {
      label: 'Moderation Enforcement',
      value: stats.removedListings + stats.suspendedUsers,
      sub: `${stats.removedListings} listings removed · ${stats.suspendedUsers} suspended`,
      icon: ShieldAlert,
      to: '/admin/reports',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Platform Overview
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Live MongoDB metrics across users, listings, conversations, offers,
          handovers, and moderation reports.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className={`rounded-2xl border bg-white p-5 transition hover:shadow-sm ${
                kpi.highlight
                  ? 'border-amber-300 bg-amber-50/40'
                  : 'border-[#0b1812]/8'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#5b6e64]">
                  {kpi.label}
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0b1812] text-[#a3e635]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-[#0b1812]">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[#64786d]">{kpi.sub}</p>
            </Link>
          );
        })}
      </div>

      <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Listings by Category
        </h2>
        <p className="mt-0.5 text-xs text-[#5b6e64]">
          Active vs reserved vs sold distribution
        </p>
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6ebe3" />
              <XAxis
                dataKey="name"
                tick={{fontSize: 11, fill: '#4c5e54'}}
                axisLine={{stroke: '#d6dfd1'}}
              />
              <YAxis
                allowDecimals={false}
                tick={{fontSize: 11, fill: '#4c5e54'}}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #d7e0d2',
                  fontSize: 12,
                }}
              />
              <Bar dataKey="active" fill="#0b1812" radius={[6, 6, 0, 0]} />
              <Bar dataKey="reserved" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="sold" fill="#a3e635" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0b1812]">
            Recent Platform Activity
          </h2>
          <Link
            to="/admin/activity"
            className="text-xs font-semibold text-[#1b4d37] hover:underline"
          >
            View full log
          </Link>
        </div>
        <div className="mt-4 divide-y divide-[#0b1812]/6">
          {logs.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#64786d]">
              No moderation actions logged yet.
            </p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0b1812]">
                    {log.action}:{' '}
                    <span className="font-normal text-[#4c5e54]">
                      {log.targetLabel}
                    </span>
                  </p>
                  <p className="text-xs text-[#64786d]">{log.details}</p>
                </div>
                <span className="shrink-0 text-[11px] text-[#73867c]">
                  {formatRelativeDate(log.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
