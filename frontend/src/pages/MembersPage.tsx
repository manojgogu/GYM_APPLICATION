import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, MoreHorizontal, Pencil, Power, UserPlus } from 'lucide-react';
import { membersApi, plansApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { MemberStatusBadge, MembershipStatusBadge } from '@/components/ui/status';
import { MemberFormModal } from '@/components/members/MemberFormModal';
import { formatDate } from '@/utils/format';
import { useDebounce } from '@/hooks/useDebounce';
import type { Member, MemberPayload, MemberSummary, MembershipPlan } from '@/types';

const STATUS_FILTERS = [
  { value: '', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

export default function MembersPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { success, error: toastError } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState(searchParams.get('status') ?? '');
  const [planId, setPlanId] = useState('');
  const [page, setPage] = useState(0);

  const [items, setItems] = useState<MemberSummary[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<MemberSummary | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const loadPlans = useCallback(async () => {
    try {
      setPlans(await plansApi.list());
    } catch {
      setPlans([]);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await membersApi.list({
        search: debouncedSearch || undefined,
        status: status || undefined,
        planId: planId ? Number(planId) : undefined,
        page,
        size: 10,
        sortBy: 'id',
        sortDir: 'desc',
      });
      setItems(result.content);
      setTotalElements(result.totalElements);
      setTotalPages(result.totalPages);
      if (result.page > result.totalPages - 1 && result.totalPages > 0) setPage(result.totalPages - 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load members. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, planId, page]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setEditing(null);
      setFormOpen(true);
      navigate('/members', { replace: true });
    }
  }, [searchParams, navigate]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const loadMemberForEdit = async (member: MemberSummary) => {
    try {
      setEditing(await membersApi.get(member.id));
      setFormOpen(true);
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to load member. Please try again.'));
    }
  };

  const handleSave = async (payload: MemberPayload) => {
    setSubmitting(true);
    try {
      if (editing) {
        await membersApi.update(editing.id, payload);
        success('Member updated successfully');
      } else {
        await membersApi.create(payload);
        success('Member added successfully');
      }
      setFormOpen(false);
      setPage(0);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to save member. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setDeactivating(true);
    try {
      const active = deactivateTarget.status === 'ACTIVE';
      if (active) {
        await membersApi.deactivate(deactivateTarget.id);
        success('Member deactivated');
      } else {
        await membersApi.activate(deactivateTarget.id);
        success('Member activated');
      }
      setDeactivateTarget(null);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to update member status. Please try again.'));
    } finally {
      setDeactivating(false);
    }
  };

  const planOptions = useMemo(
    () => [
      { value: '', label: 'All plans' },
      ...plans.map((plan) => ({ value: String(plan.id), label: plan.name })),
    ],
    [plans],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, phone, ID or email"
            className="sm:w-80"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select options={STATUS_FILTERS} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} className="w-44" />
            <Select options={planOptions} value={planId} onChange={(e) => { setPlanId(e.target.value); setPage(0); }} className="w-40" />
          </div>
        </div>
        <Button onClick={openAdd} icon={<UserPlus className="h-4 w-4" />} className="self-start sm:self-auto">
          Add Member
        </Button>
      </div>

      <Card noPadding>
        <DataTable
          items={items}
          loading={loading}
          error={error}
          onRetry={load}
          rowKey={(member) => member.id}
          onRowClick={(member) => navigate(`/members/${member.id}`)}
          emptyTitle="No members found"
          emptyDescription="Add your first member to get started."
          emptyAction={<Button size="sm" onClick={openAdd} icon={<UserPlus className="h-4 w-4" />}>Add Member</Button>}
          footer={
            <Pagination page={page} totalPages={totalPages} totalElements={totalElements} onChange={setPage} />
          }
          columns={[
            {
              key: 'id',
              header: 'Member ID',
              render: (member) => <span className="font-mono text-xs font-medium text-slate-600">{member.memberCode}</span>,
            },
            {
              key: 'name',
              header: 'Name',
              render: (member) => (
                <div>
                  <p className="font-medium text-slate-800">{member.fullName}</p>
                  <p className="text-xs text-slate-500">{member.email || '—'}</p>
                </div>
              ),
            },
            { key: 'phone', header: 'Phone', render: (member) => member.phone },
            {
              key: 'membership',
              header: 'Membership',
              render: (member) =>
                member.planName ? (
                  <div>
                    <p className="text-sm text-slate-700">{member.planName}</p>
                    <MembershipStatusBadge status={member.membershipStatus} />
                  </div>
                ) : (
                  <BadgeGrey text="No membership" />
                ),
            },
            {
              key: 'start',
              header: 'Start Date',
              render: (member) => formatDate(member.membershipStartDate),
            },
            {
              key: 'expiry',
              header: 'Expiry Date',
              render: (member) => formatDate(member.membershipExpiryDate),
            },
            {
              key: 'status',
              header: 'Status',
              render: (member) => <MemberStatusBadge status={member.status} />,
            },
            {
              key: 'actions',
              header: 'Actions',
              className: 'text-right',
              render: (member) => (
                <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                  <IconAction icon={<Eye className="h-4 w-4" />} label="View" onClick={() => navigate(`/members/${member.id}`)} />
                  <Dropdown
                    trigger={<button className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="More actions"><MoreHorizontal className="h-4 w-4" /></button>}
                  >
                    {(close) => (
                      <>
                        <DropdownItem onClick={() => { close(); navigate(`/members/${member.id}`); }}><Eye className="h-4 w-4" /> View</DropdownItem>
                        <DropdownItem onClick={() => { close(); void loadMemberForEdit(member); }}>
                          <Pencil className="h-4 w-4" /> Edit
                        </DropdownItem>
                        <DropdownItem danger onClick={() => { close(); setDeactivateTarget(member); }}>
                          <Power className="h-4 w-4" /> {member.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </DropdownItem>
                      </>
                    )}
                  </Dropdown>
                </div>
              ),
            },
          ]}
        />
      </Card>

      <MemberFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        member={editing}
        submitting={submitting}
      />

      <ConfirmationDialog
        open={deactivateTarget !== null}
        title={deactivateTarget?.status === 'ACTIVE' ? 'Deactivate member?' : 'Activate member?'}
        message={
          deactivateTarget?.status === 'ACTIVE'
            ? <>Deactivating <strong>{deactivateTarget?.fullName}</strong> will keep them on file but they won't count as an active member. Their memberships are not removed.</>
            : <>Activate <strong>{deactivateTarget?.fullName}</strong> and restore them to the active member list.</>
        }
        confirmLabel={deactivateTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        loading={deactivating}
        onConfirm={handleDeactivate}
        onCancel={() => setDeactivateTarget(null)}
      />
    </div>
  );
}

function BadgeGrey({ text }: { text: string }) {
  return <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">{text}</span>;
}

function IconAction({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label={label} title={label}>
      {icon}
    </button>
  );
}