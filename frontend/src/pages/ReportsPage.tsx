import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileSpreadsheet, FileText, Users } from 'lucide-react';
import { reportsApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { formatCurrency, toISODate, todayISO, fromISODate, daysBetween } from '@/utils/format';
import type { ReportData } from '@/types';

const RANGES = [
  { key: 'month', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' },
  { key: '3months', label: 'Last 3 Months' },
  { key: 'year', label: 'This Year' },
  { key: 'all', label: 'All Time' },
] as const;

type RangeKey = (typeof RANGES)[number]['key'];

function computeRange(key: RangeKey): { from?: string; to?: string; label: string } {
  const today = new Date();
  const to = todayISO();
  switch (key) {
    case 'month':
      return { from: toISODate(new Date(today.getFullYear(), today.getMonth(), 1)), to, label: 'This month' };
    case 'lastMonth': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = new Date(today.getFullYear(), today.getMonth(), 0);
      return { from: toISODate(start), to: toISODate(end), label: 'Last month' };
    }
    case '3months':
      return { from: toISODate(new Date(today.getFullYear(), today.getMonth() - 2, 1)), to, label: 'Last 3 months' };
    case 'year':
      return { from: toISODate(new Date(today.getFullYear(), 0, 1)), to, label: 'This year' };
    default:
      return { to, label: 'All time' };
  }
}

function aggregateToMonths(points: ReportData['monthlyRevenue']) {
  const labels = new Map<string, { revenue: number; count: number }>();
  for (const point of points) {
    const date = fromISODate(point.period) ?? new Date();
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    labels.set(key, { revenue: (labels.get(key)?.revenue ?? 0) + point.revenue, count: (labels.get(key)?.count ?? 0) + 1 });
  }
  return [...labels.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, value]) => ({
    key,
    revenue: value.revenue,
    avg: value.count > 0 ? Math.round(value.revenue / value.count) : 0,
  }));
}

export default function ReportsPage() {
  const { error: toastError } = useToast();

  const [rangeKey, setRangeKey] = useState<RangeKey>('month');
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);

  const { from, to, label } = useMemo(() => computeRange(rangeKey), [rangeKey]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await reportsApi.get(from, to));
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load report data. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const chartData = useMemo(() => (data ? aggregateToMonths(data.monthlyRevenue) : []), [data]);

  const handleExport = async (kind: 'csv' | 'pdf') => {
    setExporting(kind);
    try {
      if (kind === 'csv') {
        await reportsApi.exportCsv(from, to, `gym-report-${label.replace(/\s+/g, '-').toLowerCase()}.csv`);
      } else {
        await reportsApi.exportPdf(from, to, `gym-report-${label.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      }
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to export report. Please try again.'));
    } finally {
      setExporting(null);
    }
  };

  if (loading && !data) return <LoadingSpinner label="Generating report..." />;

  const days = from ? daysBetween(fromISODate(from)!, fromISODate(to)!) + 1 : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {RANGES.map((range) => (
            <button
              key={range.key}
              onClick={() => setRangeKey(range.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                range.key === rangeKey
                  ? 'bg-brand-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" loading={exporting === 'csv'} onClick={() => handleExport('csv')} icon={<FileSpreadsheet className="h-4 w-4" />}>
            Export CSV
          </Button>
          <Button variant="outline" size="sm" loading={exporting === 'pdf'} onClick={() => handleExport('pdf')} icon={<FileText className="h-4 w-4" />}>
            Export PDF
          </Button>
        </div>
      </div>

      <p className="text-sm text-slate-500">
        {label} · {days ? `${days} day${days === 1 ? '' : 's'}` : 'Since inception'}
      </p>

      {error ? (
        <Card className="p-10 text-center">
          <p className="text-sm text-slate-600">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={load}>Try again</Button>
        </Card>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total Revenue" value={formatCurrency(data.summary.monthlyRevenue)} sub={`${data.summary.totalPayments} payments`} />
            <StatCard label="Avg. Payment" value={formatCurrency(data.summary.averagePayment)} tone="blue" />
            <StatCard label="Members" value={String(data.summary.totalMembers)} sub={`${data.summary.activeMembers} active · ${data.summary.expiredMembers} expired`} icon={<Users className="h-5 w-5" />} tone="green" />
            <StatCard label="New Members" value={String(data.summary.newMembers)} tone="amber" />
          </div>

          <Card title="Monthly Revenue" subtitle="Revenue aggregated by month">
            {chartData.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-sm text-slate-500">No revenue in this period</div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="key" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(value: number) => `₹${value >= 1000 ? `${value / 1000}k` : value}`} width={64} />
                    <Tooltip formatter={(value: number | string) => [formatCurrency(Number(value)), 'Revenue']} />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue" fill="#4338ca" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Revenue by Plan" noPadding>
              <TableShell headers={['Plan', 'Active', 'Total', 'Revenue']}>
                {data.planStats.map((plan) => (
                  <tr key={plan.planId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{plan.planName}</td>
                    <td className="px-4 py-3 text-slate-600">{plan.activeMemberships}</td>
                    <td className="px-4 py-3 text-slate-600">{plan.totalMemberships}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{formatCurrency(plan.revenue)}</td>
                  </tr>
                ))}
              </TableShell>
            </Card>

            <Card title="Payment Methods" noPadding>
              <TableShell headers={['Method', 'Payments', 'Amount']}>
                {data.paymentMethodStats.map((stat) => (
                  <tr key={stat.paymentMethod} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Badge tone="slate">{stat.paymentMethod.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{stat.count}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{formatCurrency(stat.amount)}</td>
                  </tr>
                ))}
              </TableShell>
            </Card>
          </div>
        </>
      ) : null}

      <p className="flex items-center gap-1.5 text-xs text-slate-400">
        <Download className="h-3.5 w-3.5" /> Export the current date range as a CSV or PDF file.
      </p>
    </div>
  );
}

function TableShell({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="table-scroll border-0 !rounded-none shadow-none">
      <table className="w-full min-w-[420px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 text-xs font-semibold text-slate-500 first:text-left">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}