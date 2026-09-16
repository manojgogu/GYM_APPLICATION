import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IndianRupee, Plus, Receipt, Search } from 'lucide-react';
import { membersApi, paymentsApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal, ModalFooter } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { formatCurrency, formatDate, formatDateTime, todayISO } from '@/utils/format';
import { useDebounce } from '@/hooks/useDebounce';
import type { MemberSummary, Payment, PaymentMethod, PaymentPayload, PaymentSummary } from '@/types';

const METHOD_OPTIONS = [
  { value: '', label: 'All methods' },
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
];

const METHOD_TONES: Record<PaymentMethod, { tone: 'green' | 'blue' | 'amber' | 'slate'; label: string }> = {
  CASH: { tone: 'green', label: 'CASH' },
  UPI: { tone: 'blue', label: 'UPI' },
  CARD: { tone: 'amber', label: 'CARD' },
  BANK_TRANSFER: { tone: 'slate', label: 'BANK TRANSFER' },
};

interface PayForm {
  memberId: string;
  amount: string;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionReference: string;
  notes: string;
}

export default function PaymentsPage() {
  const [searchParams] = useSearchParams();
  const { success, error: toastError } = useToast();

  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [method, setMethod] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(0);

  const [items, setItems] = useState<Payment[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [form, setForm] = useState<PayForm>({ memberId: '', amount: '', paymentDate: todayISO(), paymentMethod: 'UPI', transactionReference: '', notes: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<Payment | null>(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await paymentsApi.list({
        search: debouncedSearch || undefined,
        paymentMethod: method || undefined,
        from: from || undefined,
        to: to || undefined,
        page,
        size: 10,
        sortBy: 'paymentDate',
        sortDir: 'desc',
      });
      setItems(result.content);
      setTotalElements(result.totalElements);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load payments. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, method, from, to, page]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    paymentsApi.summary().then(setSummary).catch(() => setSummary(null));
  }, []);

  useEffect(() => {
    membersApi
      .list({ page: 0, size: 100, sortBy: 'joiningDate', sortDir: 'desc' })
      .then((result) => setMembers(result.content))
      .catch(() => setMembers([]));
  }, []);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setForm({ memberId: '', amount: '', paymentDate: todayISO(), paymentMethod: 'UPI', transactionReference: '', notes: '' });
      setFormOpen(true);
    }
  }, [searchParams]);

  const memberOptions = useMemo(
    () => members.map((m) => ({ value: String(m.id), label: `${m.fullName} (${m.memberCode})` })),
    [members],
  );

  const openAdd = () => {
    setForm({ memberId: '', amount: '', paymentDate: todayISO(), paymentMethod: 'UPI', transactionReference: '', notes: '' });
    setFormOpen(true);
  };

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!form.memberId) {
      toastError('Please select a member');
      return;
    }
    const amount = Number(form.amount);
    if (!amount || amount <= 0) {
      toastError('Please enter a valid amount');
      return;
    }
    const payload: PaymentPayload = {
      memberId: Number(form.memberId),
      amount,
      paymentDate: form.paymentDate,
      paymentMethod: form.paymentMethod,
      transactionReference: form.transactionReference || undefined,
      notes: form.notes || undefined,
    };
    setSubmitting(true);
    try {
      const created = await paymentsApi.create(payload);
      success('Payment recorded successfully');
      setFormOpen(false);
      loadPayments();
      paymentsApi.summary().then(setSummary).catch(() => setSummary(null));
      setReceipt(created);
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to record payment. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today"
          value={summary ? formatCurrency(summary.todayAmount) : '—'}
          sub={`${summary?.todayCount ?? 0} payments`}
          icon={<IndianRupee className="h-5 w-5" />}
        />
        <StatCard
          label="This Week"
          value={summary ? formatCurrency(summary.weekAmount) : '—'}
          sub={`${summary?.weekCount ?? 0} payments`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          label="This Month"
          value={summary ? formatCurrency(summary.monthAmount) : '—'}
          sub={`${summary?.monthCount ?? 0} payments`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          label="Total Revenue"
          value={summary ? formatCurrency(summary.totalRevenue) : '—'}
          sub={`${summary?.totalCount ?? 0} payments`}
          icon={<IndianRupee className="h-5 w-5" />}
          tone="amber"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar value={search} onChange={setSearch} placeholder="Search member, ID, reference" className="sm:w-64" />
          <div className="flex flex-wrap items-center gap-2">
            <Select options={METHOD_OPTIONS} value={method} onChange={(e) => { setMethod(e.target.value); setPage(0); }} className="w-44" />
            <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} className="!w-auto" aria-label="From date" />
            <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} className="!w-auto" aria-label="To date" />
          </div>
        </div>
        <Button onClick={openAdd} icon={<Plus className="h-4 w-4" />} className="self-start sm:self-auto">
          Record Payment
        </Button>
      </div>

      {/* Table */}
      <Card noPadding>
        <DataTable
          items={items}
          loading={loading}
          error={error}
          onRetry={loadPayments}
          rowKey={(p) => p.id}
          emptyTitle="No payments found"
          emptyDescription="Record a payment to see it here."
          emptyAction={<Button size="sm" onClick={openAdd} icon={<Plus className="h-4 w-4" />}>Record Payment</Button>}
          footer={<Pagination page={page} totalPages={totalPages} totalElements={totalElements} onChange={setPage} />}
          columns={[
            { key: 'code', header: 'ID', render: (p) => <span className="font-mono text-xs text-slate-500">{p.paymentCode}</span> },
            {
              key: 'member',
              header: 'Member',
              render: (p) => (
                <div>
                  <p className="font-medium text-slate-800">{p.memberName}</p>
                  <p className="text-xs text-slate-500">{p.memberCode}</p>
                </div>
              ),
            },
            { key: 'amount', header: 'Amount', className: 'font-semibold text-slate-800', render: (p) => formatCurrency(p.amount) },
            {
              key: 'method',
              header: 'Method',
              render: (p) => <Badge tone={METHOD_TONES[p.paymentMethod].tone}>{METHOD_TONES[p.paymentMethod].label}</Badge>,
            },
            { key: 'date', header: 'Date', render: (p) => formatDate(p.paymentDate) },
            {
              key: 'reference',
              header: 'Reference',
              render: (p) => p.transactionReference ? <span className="font-mono text-xs text-slate-500">{p.transactionReference}</span> : <span className="text-slate-400">—</span>,
            },
            { key: 'receivedBy', header: 'Received by', render: (p) => p.receivedByName ?? <span className="text-slate-400">—</span> },
            {
              key: 'actions',
              header: '',
              className: 'text-right',
              render: (p) => (
                <Button size="sm" variant="ghost" onClick={() => setReceipt(p)} icon={<Receipt className="h-4 w-4" />}>
                  Receipt
                </Button>
              ),
            },
          ]}
        />
      </Card>

      {/* Add payment */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Record Payment"
        description="Record a payment received from a member"
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Member *"
            options={memberOptions}
            placeholder="Select member"
            value={form.memberId}
            onChange={(e) => setForm({ ...form, memberId: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Amount (₹) *" type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <Input label="Payment date *" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
          </div>
          <Select
            label="Payment method *"
            options={METHOD_OPTIONS.filter((opt) => opt.value)}
            value={form.paymentMethod}
            onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}
          />
          <Input label="Transaction reference" value={form.transactionReference} onChange={(e) => setForm({ ...form, transactionReference: e.target.value })} placeholder="UTR / receipt / cheque number" />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
          <ModalFooter onCancel={() => setFormOpen(false)} onConfirm={handleSubmit} confirmLabel="Save Payment" loading={submitting} />
        </form>
      </Modal>

      {/* Receipt */}
      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}

function ReceiptModal({ receipt, onClose }: { receipt: Payment | null; onClose: () => void }) {
  if (!receipt) return null;
  return (
    <Modal
      open={receipt !== null}
      onClose={onClose}
      title="Payment Receipt"
      size="md"
      footer={
        <Button variant="outline" onClick={() => window.print()}>
          Print
        </Button>
      }
    >
      <div className="print-area rounded-xl border border-slate-200 p-5">
        <div className="flex items-center gap-3 border-b border-dashed border-slate-200 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Search className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900">Payment Receipt</p>
            <p className="text-xs text-slate-500">{formatDateTime(receipt.createdAt)}</p>
          </div>
        </div>
        <dl className="mt-4 space-y-2.5 text-sm">
          <ReceiptRow label="Receipt no." value={receipt.paymentCode} />
          <ReceiptRow label="Member" value={`${receipt.memberName} (${receipt.memberCode})`} />
          <ReceiptRow label="Amount" value={formatCurrency(receipt.amount)} valueClass="font-semibold text-brand-700" />
          <ReceiptRow label="Payment method" value={METHOD_TONES[receipt.paymentMethod].label} />
          <ReceiptRow label="Date" value={formatDate(receipt.paymentDate)} />
          <ReceiptRow label="Reference" value={receipt.transactionReference ?? '—'} />
          <ReceiptRow label="Received by" value={receipt.receivedByName ?? '—'} />
          {receipt.notes && <ReceiptRow label="Notes" value={receipt.notes} />}
        </dl>
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">Thank you for choosing us!</p>
    </Modal>
  );
}

function ReceiptRow({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className={`text-right ${valueClass ?? 'text-slate-800'}`}>{value}</dd>
    </div>
  );
}