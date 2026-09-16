import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  IndianRupee,
  Plus,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { StatCard } from '@/components/ui/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DataTable } from '@/components/ui/DataTable';
import { formatCurrency, formatDate } from '@/utils/format';
import type {
  ActivityLog,
  DashboardStats,
  ExpiringMembership,
  Payment,
  RevenuePoint,
} from '@/types';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [expiring, setExpiring] = useState<ExpiringMembership[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, r, p, e, logs] = await Promise.all([
        dashboardApi.statistics(),
        dashboardApi.revenue(),
        dashboardApi.recentPayments(),
        dashboardApi.expiringMemberships(),
        dashboardApi.activityLogs(8),
      ]);
      setStats(s);
      setRevenue(r);
      setRecentPayments(p);
      setExpiring(e);
      setActivityLogs(logs);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load dashboard data. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="glass h-28 animate-pulse rounded-xl border border-slate-200/50" />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card className="p-10 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
        <p className="mt-3 text-sm font-medium text-slate-800">{error}</p>
        <Button variant="outline" className="mt-4" onClick={load}>
          Try again
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick actions */}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => navigate('/members?action=new')} icon={<UserPlus className="h-4 w-4" />}>
          Add Member
        </Button>
        <Button size="sm" variant="secondary" onClick={() => navigate('/payments?action=new')} icon={<Wallet className="h-4 w-4" />}>
          Add Payment
        </Button>
        <Button size="sm" variant="secondary" onClick={() => navigate('/memberships?action=new')} icon={<Plus className="h-4 w-4" />}>
          New Membership
        </Button>
        <Button size="sm" variant="secondary" onClick={() => navigate('/plans?action=new')} icon={<Plus className="h-4 w-4" />}>
          Create Plan
        </Button>
      </div>

      {/* Statistics cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Members"
          icon={<Users className="h-4 w-4" />}
          tone="blue"
          onClick={() => navigate('/members')}
          value={stats.totalMembers}
          sub={`${stats.newMembersThisMonth} joined this month`}
        />
        <StatCard
          label="Active Members"
          icon={<Activity className="h-4 w-4" />}
          tone="green"
          value={stats.activeMembers}
          sub={`${stats.activeMemberships} active memberships`}
        />
        <StatCard
          label="Expired Members"
          icon={<TrendingDown className="h-4 w-4" />}
          tone="red"
          onClick={() => navigate('/memberships?status=EXPIRED')}
          value={stats.expiredMembers}
          sub={`${stats.expiringSoon} expiring soon`}
        />
        <StatCard
          label="Monthly Revenue"
          icon={<IndianRupee className="h-4 w-4" />}
          tone="default"
          value={formatCurrency(stats.currentMonthRevenue)}
          sub={
            <span className="inline-flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              {formatCurrency(stats.currentWeekRevenue)} this week
            </span>
          }
        />
      </div>

      {/* Revenue chart + status overview */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card
          title="Revenue Overview"
          subtitle="Last 12 months"
          className="xl:col-span-2"
          bodyClassName="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenue} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${Number(value) / 1000}k`}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid rgba(148,163,184,0.3)',
                  background: 'rgba(15,17,34,0.92)',
                  color: '#e2e8f0',
                  fontSize: 12,
                  backdropFilter: 'blur(8px)',
                }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#revenueFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Membership Status" subtitle="Current active memberships">
          <div className="space-y-3">
            {[
              { label: 'Active', value: stats.activeMemberships, tone: 'green' as const },
              { label: 'Expiring Soon', value: stats.expiringSoon, tone: 'amber' as const },
              { label: 'Expired', value: stats.expiredMembers, tone: 'red' as const },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">{row.label}</span>
                  <span className="font-semibold text-slate-900">{row.value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      row.tone === 'green'
                        ? 'bg-emerald-500'
                        : row.tone === 'amber'
                          ? 'bg-amber-500'
                          : 'bg-red-500'
                    }`}
                  />
                </div>
              </div>
            ))}
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              Today's revenue: <span className="font-semibold text-slate-800">{formatCurrency(stats.todayRevenue)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent payments + expiring */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card
          title="Recent Payments"
          actions={
            <Link to="/payments" className="text-xs font-medium text-brand-600 hover:text-brand-700">
              View all
            </Link>
          }
          noPadding
        >
          <DataTable
            items={recentPayments}
            rowKey={(p) => p.id}
            emptyTitle="No payments yet"
            onRowClick={() => navigate('/payments')}
            columns={[
              {
                key: 'member',
                header: 'Member',
                render: (p) => (
                  <div>
                    <p className="font-medium text-slate-800">{p.memberName}</p>
                    <p className="text-xs text-slate-500">{p.paymentCode}</p>
                  </div>
                ),
              },
              {
                key: 'method',
                header: 'Method',
                render: (p) => <Badge tone="slate">{p.paymentMethod}</Badge>,
              },
              {
                key: 'date',
                header: 'Date',
                render: (p) => formatDate(p.paymentDate),
              },
              {
                key: 'amount',
                header: 'Amount',
                className: 'text-right font-semibold text-slate-900',
                render: (p) => formatCurrency(p.amount),
              },
            ]}
          />
        </Card>

        <Card
          title="Expiring Memberships"
          subtitle="Next 30 days"
          actions={
            <Link to="/memberships?status=EXPIRING_SOON" className="text-xs font-medium text-brand-600 hover:text-brand-700">
              View all
            </Link>
          }
          noPadding
        >
          <DataTable
            items={expiring}
            rowKey={(m) => m.membershipId}
            emptyTitle="Nothing expiring soon"
            emptyDescription="You're all caught up."
            onRowClick={(m) => navigate(`/members/${m.memberId}`)}
            columns={[
              {
                key: 'member',
                header: 'Member',
                render: (m) => (
                  <div>
                    <p className="font-medium text-slate-800">{m.memberName}</p>
                    <p className="text-xs text-slate-500">{m.memberPhone}</p>
                  </div>
                ),
              },
              { key: 'plan', header: 'Plan', render: (m) => m.planName },
              {
                key: 'expiry',
                header: 'Expiry',
                render: (m) =>
                  m.daysRemaining < 0 ? (
                    <Badge tone="red">EXPIRED</Badge>
                  ) : m.daysRemaining <= 7 ? (
                    <Badge tone="amber">{formatDate(m.expiryDate)} · {m.daysRemaining}d left</Badge>
                  ) : (
                    <span className="text-sm text-slate-600">{formatDate(m.expiryDate)}</span>
                  ),
              },
              {
                key: 'action',
                header: 'Action',
                render: (m) => (
                  <Button size="sm" variant="outline" onClick={() => navigate(`/members/${m.memberId}`)}>
                    Renew
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </div>

      {/* Activity log */}
      <Card title="Recent Activity" subtitle="Actions performed by admins" noPadding>
        <DataTable
          items={activityLogs}
          rowKey={(l) => l.id}
          emptyTitle="No activity yet"
          columns={[
            {
              key: 'user',
              header: 'User',
              render: (l) => <span className="font-medium text-slate-800">{l.userName}</span>,
            },
            {
              key: 'description',
              header: 'Action',
              render: (l) => <span className="text-slate-600">{l.description}</span>,
            },
            {
              key: 'type',
              header: 'Type',
              render: (l) => <Badge tone="blue">{l.actionType.replace(/_/g, ' ')}</Badge>,
            },
            {
              key: 'time',
              header: 'When',
              className: 'text-right',
              render: (l) => formatDate(l.createdAt, 'Recently'),
            },
          ]}
        />
      </Card>
    </div>
  );
}