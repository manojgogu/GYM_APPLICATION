import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, RefreshCw, XCircle } from 'lucide-react';
import { membersApi, membershipsApi, plansApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { Modal, ModalFooter } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { MembershipStatusBadge } from '@/components/ui/status';
import { formatCurrency, formatDate, todayISO } from '@/utils/format';
import { useDebounce } from '@/hooks/useDebounce';
import type { Membership, MembershipPayload, MembershipPlan, MemberSummary } from '@/types';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'ACTIVE', label: 'ACTIVE' },
  { value: 'EXPIRING_SOON', label: 'EXPIRING SOON' },
  { value: 'EXPIRED', label: 'EXPIRED' },
  { value: 'CANCELLED', label: 'CANCELLED' },
];

const PAYMENT_OPTIONS = [
  { value: '', label: 'No payment now' },
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
];

interface AssignForm {
  mode: 'create' | 'renew';
  membershipId?: number;
  memberId: string;
  planId: string;
  startDate: string;
  amount: string;
  paymentMethod: string;
}

export default function MembershipsPage() {
  const [searchParams] = useSearchParams();
  const { success, error: toastError } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState(searchParams.get('status') ?? '');
  const [planId, setPlanId] = useState('');
  const [page, setPage] = useState(0);

  const [items, setItems] = useState<Membership[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [members, setMembers] = useState<MemberSummary[]>([]);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignForm, setAssignForm] = useState<AssignForm>({
    mode: 'create',
    memberId: '',
    planId: '',
    startDate: todayISO(),
    amount: '',
    paymentMethod: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Membership | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await membershipsApi.list({
        search: debouncedSearch || undefined,
        status: status || undefined,
        planId: planId ? Number(planId) : undefined,
        page,
        size: 10,
        sortBy: 'startDate',
        sortDir: 'desc',
      });
      setItems(result.content);
      setTotalElements(result.totalElements);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load memberships. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, planId, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    plansApi.list().then(setPlans).catch(() => setPlans([]));
    membersApi.list({ page: 0, size: 100, sortBy: 'joiningDate', sortDir: 'desc' })
      .then((result) => setMembers(result.content))
      .catch(() => setMembers([]));
  }, []);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setAssignForm({ mode: 'create', memberId: '', planId: '', startDate: todayISO(), amount: '', paymentMethod: 'UPI' });
      setAssignOpen(true);
    }
  }, [searchParams]);

  const openCreate = () => {
    setAssignForm({ mode: 'create', memberId: '', planId: '', startDate: todayISO(), amount: '', paymentMethod: 'UPI' });
    setAssignOpen(true);
  };

  const openRenew = (membership: Membership) => {
    setAssignForm({
      mode: 'renew',
      membershipId: membership.id,
      memberId: String(membership.memberId),
      planId: '',
      startDate: todayISO(),
      amount: String(membership.amount),
      paymentMethod: 'UPI',
    });
    setAssignOpen(true);
  };

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!assignForm.planId) {
      toastError('Please select a plan');
      return;
    }
    setSubmitting(true);
    try {
      if (assignForm.mode === 'renew' && assignForm.membershipId) {
        await membershipsApi.renew(assignForm.membershipId, {
          planId: Number(assignForm.planId),
          startDate: assignForm.startDate,
          amount: assignForm.amount ? Number(assignForm.amount) : undefined,
          paymentMethod: assignForm.paymentMethod || undefined,
        });
        success('Membership renewed successfully');
      } else {
        const payload: MembershipPayload = {
          memberId: Number(assignForm.memberId),
          planId: Number(assignForm.planId),
          startDate: assignForm.startDate,
          amount: assignForm.amount ? Number(assignForm.amount) : undefined,
          payment: assignForm.paymentMethod
            ? { paymentMethod: assignForm.paymentMethod }
            : undefined,
        };
        await membershipsApi.create(payload);
        success('Membership assigned successfully');
      }
      setAssignOpen(false);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to save membership. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await membershipsApi.cancel(cancelTarget.id);
      success('Membership cancelled');
      setCancelTarget(null);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to cancel membership. Please try again.'));
    } finally {
      setCancelling(false);
    }
  };

  const planOptions = useMemo(
    () => [{ value: '', label: 'All plans' }, ...plans.map((p) => ({ value: String(p.id), label: p.name }))],
    [plans],
  );

  const memberOptions = useMemo(
    () => members.map((m) => ({ value: String(m.id), label: `${m.fullName} (${m.memberCode})` })),
    [members],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar value={search} onChange={setSearch} placeholder="Search member name, phone or ID" className="sm:w-72" />
          <div className="flex flex-wrap items-center gap-2">
            <Select options={STATUS_OPTIONS} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} className="w-44" />
            <Select options={planOptions} value={planId} onChange={(e) => { setPlanId(e.target.value); setPage(0); }} className="w-40" />
          </div>
        </div>
        <Button onClick={openCreate} icon={<Plus className="h-4 w-4" />} className="self-start sm:self-auto">
          New Membership
        </Button>
      </div>

      <Card noPadding>
        <DataTable
          items={items}
          loading={loading}
          error={error}
          onRetry={load}
          rowKey={(m) => m.id}
          emptyTitle="No memberships found"
          emptyDescription="Assign a membership plan to a member to get started."
          emptyAction={<Button size="sm" onClick={openCreate} icon={<Plus className="h-4 w-4" />}>New Membership</Button>}
          footer={<Pagination page={page} totalPages={totalPages} totalElements={totalElements} onChange={setPage} />}
          columns={[
            {
              key: 'id',
              header: 'ID',
              render: (m) => <span className="font-mono text-xs text-slate-500">#MS{String(m.id).padStart(5, '0')}</span>,
            },
            {
              key: 'member',
              header: 'Member',
              render: (m) => (
                <div>
                  <p className="font-medium text-slate-800">{m.memberName}</p>
                  <p className="text-xs text-slate-500">{m.memberCode} · {m.memberPhone}</p>
                </div>
              ),
            },
            { key: 'plan', header: 'Plan', render: (m) => m.planName },
            { key: 'start', header: 'Start', render: (m) => formatDate(m.startDate) },
            { key: 'expiry', header: 'Expiry', render: (m) => formatDate(m.expiryDate) },
            { key: 'amount', header: 'Amount', className: 'font-semibold text-slate-800', render: (m) => formatCurrency(m.amount) },
            { key: 'status', header: 'Status', render: (m) => <MembershipStatusBadge status={m.status} /> },
            {
              key: 'days',
              header: 'Days left',
              render: (m) => {
                if (m.status === 'CANCELLED' || m.status === 'EXPIRED') return <span className="text-slate-400">—</span>;
                return (
                  <span className={m.daysRemaining <= 7 ? 'font-semibold text-amber-600' : 'text-slate-600'}>
                    {m.daysRemaining}d
                  </span>
                );
              },
            },
            {
              key: 'actions',
              header: 'Actions',
              className: 'text-right',
              render: (m) => (
                <div className="flex justify-end gap-1">
                  {m.status !== 'CANCELLED' && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => openRenew(m)} icon={<RefreshCw className="h-4 w-4" />}>
                        Renew
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setCancelTarget(m)} icon={<XCircle className="h-4 w-4" />}>
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={assignForm.mode === 'renew' ? 'Renew Membership' : 'New Membership'}
        description={assignForm.mode === 'renew' ? 'Extend this member\'s membership' : 'Assign a plan to a member'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {assignForm.mode === 'create' && (
            <Select
              label="Member *"
              options={memberOptions}
              placeholder="Select member"
              value={assignForm.memberId}
              onChange={(e) => setAssignForm({ ...assignForm, memberId: e.target.value })}
            />
          )}
          <Select
            label="Plan *"
            options={plans.filter((p) => p.active).map((p) => ({ value: String(p.id), label: `${p.name} — ${formatCurrency(p.price)} (${p.durationLabel})` }))}
            placeholder="Select plan"
            value={assignForm.planId}
            onChange={(e) => {
              const plan = plans.find((p) => p.id === Number(e.target.value));
              setAssignForm({ ...assignForm, planId: e.target.value, amount: plan ? String(plan.price) : assignForm.amount });
            }}
          />
          <Input label="Start date *" type="date" value={assignForm.startDate} onChange={(e) => setAssignForm({ ...assignForm, startDate: e.target.value })} />
          <Input label="Amount" type="number" min="0.01" step="0.01" value={assignForm.amount} onChange={(e) => setAssignForm({ ...assignForm, amount: e.target.value })} hint="Defaults to the plan price" />
          <Select label="Payment method" options={PAYMENT_OPTIONS} value={assignForm.paymentMethod} onChange={(e) => setAssignForm({ ...assignForm, paymentMethod: e.target.value })} />
          <ModalFooter
            onCancel={() => setAssignOpen(false)}
            onConfirm={handleSubmit}
            confirmLabel={assignForm.mode === 'renew' ? 'Renew' : 'Assign'}
            loading={submitting}
          />
        </form>
      </Modal>

      <ConfirmationDialog
        open={cancelTarget !== null}
        title="Cancel membership?"
        message={
          <>
            Cancel the <strong>{cancelTarget?.planName}</strong> membership of <strong>{cancelTarget?.memberName}</strong>? This will mark it as CANCELLED.
          </>
        }
        confirmLabel="Cancel Membership"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}