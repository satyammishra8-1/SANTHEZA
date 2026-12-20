import {useMemo} from 'react';
import {Link} from 'react-router-dom';
import {
  Area,
  AreaChart,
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
  Clock,
  Flag,
  Package,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {adminService} from '@/src/services/adminService';
import {formatRelativeDate} from '@/src/utils/format';

export function AdminOverviewPage() {
  useDocumentTitle('Admin Overview — Santheza');
  const {catalogVersion} = useMarketplace();

  const {stats, logs} = useMemo(() => {
    void catalogVersion;
    return {
      stats: adminService.getOverviewStats(),
      logs: adminService.getLogs().slice(0, 5),
    };
  }, [catalogVersion]);

  const kpis = [
    {
      label: 'Total Students',
      value: stats.totalStudents,
      sub: `${stats.verifiedStudents} verified`,
      icon: Users,
      to: '/admin/students',
    },
    {
      label: 'Pending Verifications',
      value: stats.pendingVerifications,
      sub: 'Awaiting ID review',
      icon: Clock,
      to: '/admin/students',
      highlight: stats.pendingVerifications > 0,
    },
    {
      label: 'Active Listings',
      value: stats.activeListings,
      sub: `${stats.soldListings} sold · ${stats.expiredListings} expired`,
      icon: Package,
      to: '/admin/products',
    },
    {
      label: 'Pending Reports',
      value: stats.pendingReports,
      sub: 'Moderation queue',
      icon: Flag,
      to: '/admin/reports',
      highlight: stats.pendingReports > 0,
    },
    {
      label: 'Suspended Accounts',
      value: stats.suspendedStudents,
      sub: `${stats.removedListings} listings removed`,
      icon: ShieldAlert,
      to: '/admin/students',
    },
    {
      label: 'Payment Records',
      value: stats.totalTransactions,
      sub: 'Direct UPI / Cash',
      icon: CheckCircle2,
      to: '/admin/products',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Campus Marketplace Overview
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Live metrics computed from local demo records across students,
          listings, reports, and moderation actions.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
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

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0b1812]">
            Listings by Category
          </h2>
          <p className="mt-0.5 text-xs text-[#5b6e64]">
            Active vs sold vs expired distribution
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
                <Bar dataKey="sold" fill="#a3e635" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expired" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0b1812]">
            Marketplace Activity Trend
          </h2>
          <p className="mt-0.5 text-xs text-[#5b6e64]">
            Simulated weekly listings and enquiries overview
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6ebe3" />
                <XAxis
                  dataKey="week"
                  tick={{fontSize: 11, fill: '#4c5e54'}}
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
                <Area
                  type="monotone"
                  dataKey="enquiries"
                  stroke="#0b1812"
                  fill="#a3e635"
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="listings"
                  stroke="#1f5c3f"
                  fill="#1f5c3f"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recent Moderation Activity */}
      <section className="rounded-3xl border border-[#0b1812]/8 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0b1812]">
            Recent Moderation Activity
          </h2>
          <Link
            to="/admin/activity"
            className="text-xs font-semibold text-[#1b4d37] hover:underline"
          >
            View full log
          </Link>
        </div>
        <div className="mt-4 divide-y divide-[#0b1812]/6">
          {logs.map((log) => (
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
          ))}
        </div>
      </section>
    </div>
  );
}
