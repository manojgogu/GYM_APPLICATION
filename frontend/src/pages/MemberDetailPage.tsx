import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Power,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { membersApi, membershipsApi, plansApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal, ModalFooter } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { MemberStatusBadge, MembershipStatusBadge } from '@/components/ui/status';
import { MemberFormModal } from '@/components/members/MemberFormModal';
import { formatCurrency, formatDate, todayISO } from '@/utils/format';
import type { Member, MemberPayload, MembershipInfo, MembershipPlan } from '@/types';

type AssignFormState = {
  mode: 'create' | 'renew';
  membershipId?: number;
  planId: string;
  startDate: string;
  amount: string;
  paymentMethod: string;
  transactionReference: string;
};

const EMPTY_ASSIGN: AssignFormState = {
  mode: 'create',
  planId: '',
  startDate: todayISO(),
  amount: '',
  paymentMethod: 'UPI',
  transactionReference: '',
};

const PAYMENT_OPTIONS = [
  { value: '', label: 'No payment method selected' },
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
];

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const memberId = Number(id);
  const { success, error: toastError } = useToast();

  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [plans, setPlans] = useState<MembershipPlan[]>([]);

  const [editOpen, setEditOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignForm, setAssignForm] = useState<AssignFormState>(EMPTY_ASSIGN);
  const [submitting, setSubmitting] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<MembershipInfo | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setMember(await membersApi.get(memberId));
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load member details. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [memberId]);

  useEffect(() => {
    load();
    plansApi.list().then(setPlans).catch(() => setPlans([]));
  }, [load]);

  const handleSave = async (payload: MemberPayload) => {
    setSubmitting(true);
    try {
      await membersApi.update(memberId, payload);
      success('Member updated successfully');
      setEditOpen(false);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to update member. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!member) return;
    setDeactivating(true);
    try {
      if (member.status === 'ACTIVE') {
        await membersApi.deactivate(member.id);
        success('Member deactivated');
      } else {
        await membersApi.activate(member.id);
        success('Member activated');
      }
      setDeactivateOpen(false);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to update member status. Please try again.'));
    } finally {
      setDeactivating(false);
    }
  };

  const openAssign = () => {
    const latest = member?.memberships?.[0];
    setAssignForm({
      mode: latest ? 'renew' : 'create',
      membershipId: latest?.membershipId,
      planId: '',
      startDate: todayISO(),
      amount: latest ? String(latest.amount) : '',
      paymentMethod: 'UPI',
      transactionReference: '',
    });
    setAssignOpen(true);
  };

  const openRenew = (membership: MembershipInfo) => {
    setAssignForm({
      mode: 'renew',
      membershipId: membership.membershipId,
      planId: '',
      startDate: todayISO(),
      amount: String(membership.amount),
      paymentMethod: 'UPI',
      transactionReference: '',
    });
    setAssignOpen(true);
  };

  const handleAssign = async (event?: FormEvent) => {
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
          transactionReference: assignForm.transactionReference || undefined,
        });
        success('Membership renewed successfully');
      } else {
        await membershipsApi.create({
          memberId,
          planId: Number(assignForm.planId),
          startDate: assignForm.startDate,
          amount: assignForm.amount ? Number(assignForm.amount) : undefined,
          payment: assignForm.paymentMethod
            ? {
                paymentMethod: assignForm.paymentMethod,
                transactionReference: assignForm.transactionReference || undefined,
                notes: 'Membership',
              }
            : undefined,
        });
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
    setDeactivating(true);
    try {
      await membershipsApi.cancel(cancelTarget.membershipId);
      success('Membership cancelled');
      setCancelTarget(null);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to cancel membership. Please try again.'));
    } finally {
      setDeactivating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading member..." />;
  if (error || !member) {
    return (
      <Card className="p-10 text-center">
        <p className="text-sm text-slate-600">{error}</p>
        <Link to="/members" className="mt-3 inline-flex items-center gap-1 text-sm text-brand-600">
          <ArrowLeft className="h-4 w-4" /> Back to members
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/members" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Members
      </Link>

      {/* Profile */}
      <Card noPadding className="overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-brand-700 to-brand-500" />
        <div className="px-5 pb-5">
          <div className="-mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-end gap-4">
              <Avatar name={member.fullName} size="lg" className="ring-4 ring-white" />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-slate-900">{member.fullName}</h2>
                  <MemberStatusBadge status={member.status} />
                </div>
                <p className="text-xs text-slate-500">
                  {member.memberCode} · Joined {formatDate(member.joiningDate)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => setEditOpen(true)} icon={<Pencil className="h-4 w-4" />}>
                Edit
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setDeactivateOpen(true)} icon={<Power className="h-4 w-4" />}>
                {member.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
              </Button>
              <Button size="sm" onClick={openAssign} icon={<UserPlus className="h-4 w-4" />}>
                {member.memberships.length > 0 ? 'Renew Membership' : 'Assign Membership'}
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ContactItem icon={<Phone className="h-4 w-4" />} label="Phone" value={member.phone} />
            <ContactItem icon={<Mail className="h-4 w-4" />} label="Email" value={member.email} />
            <ContactItem icon={<Calendar className="h-4 w-4" />} label="Date of birth" value={formatDate(member.dateOfBirth)} />
            <ContactItem icon={<MapPin className="h-4 w-4" />} label="Location" value={[member.city, member.state].filter(Boolean).join(', ') || '—'} />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ContactItem icon={<Phone className="h-4 w-4" />} label="Emergency contact" value={member.emergencyContactName} />
            <ContactItem icon={<Phone className="h-4 w-4" />} label="Emergency phone" value={member.emergencyContactPhone} />
            <ContactItem icon={<CreditCard className="h-4 w-4" />} label="Total spent" value={formatCurrency(member.totalSpent)} />
            <ContactItem icon={<MapPin className="h-4 w-4" />} label="Address" value={member.address || '—'} />
          </div>
        </div>
      </Card>

      {/* Membership history */}
      <Card
        title="Membership History"
        actions={
          <Button size="sm" variant="outline" onClick={openAssign} icon={<RefreshCw className="h-4 w-4" />}>
            Renew
          </Button>
        }
        noPadding
      >
        {member.memberships.length === 0 ? (
          <div className="px-5 pb-6 pt-2 text-center text-sm text-slate-500">
            No memberships yet.{' '}
            <button onClick={openAssign} className="font-medium text-brand-600 hover:text-brand-700">
              Assign a membership
            </button>
          </div>
        ) : (
          <div className="table-scroll border-0 !rounded-none shadow-none">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">Plan</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">Start</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">Expiry</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">Amount</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500">Days left</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {member.memberships.map((membership) => (
                  <tr key={membership.membershipId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{membership.planName}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(membership.startDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(membership.expiryDate)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{formatCurrency(membership.amount)}</td>
                    <td className="px-4 py-3"><MembershipStatusBadge status={membership.status} /></td>
                    <td className="px-4 py-3">
                      {membership.status === 'CANCELLED' || membership.status === 'EXPIRED' ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <span className={membership.daysRemaining <= 7 ? 'font-semibold text-amber-600' : 'text-slate-600'}>
                          {membership.daysRemaining}d
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {membership.status === 'CANCELLED' ? null : (
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" onClick={() => openRenew(membership)}>
                            Renew
                          </Button>
                          <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setCancelTarget(membership)}>
                            Cancel
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <MemberFormModal open={editOpen} onClose={() => setEditOpen(false)} onSubmit={handleSave} member={member} submitting={submitting} />

      {/* Assign / renew modal */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={assignForm.mode === 'renew' ? 'Renew Membership' : 'Assign Membership'}
        description={assignForm.mode === 'renew' ? 'Creates a new membership linked to the current one' : 'Pick a plan and start date'}
        size="md"
      >
        <form onSubmit={handleAssign} className="space-y-4">
          <Select
            label="Plan *"
            options={plans.filter((plan) => plan.active).map((plan) => ({ value: String(plan.id), label: `${plan.name} — ${formatCurrency(plan.price)}` }))}
            placeholder="Select a plan"
            value={assignForm.planId}
            onChange={(e) => {
              const plan = plans.find((p) => p.id === Number(e.target.value));
              setAssignForm((form) => ({
                ...form,
                planId: e.target.value,
                amount: plan ? String(plan.price) : '',
              }));
            }}
          />
          <Input label="Start date *" type="date" value={assignForm.startDate} onChange={(e) => setAssignForm({ ...assignForm, startDate: e.target.value })} />
          <Input label="Amount" type="number" min="0" step="0.01" value={assignForm.amount} onChange={(e) => setAssignForm({ ...assignForm, amount: e.target.value })} hint="Defaults to the plan price" />
          <Select
            label="Payment method"
            options={PAYMENT_OPTIONS}
            value={assignForm.paymentMethod}
            onChange={(e) => setAssignForm({ ...assignForm, paymentMethod: e.target.value })}
          />
          <Input label="Transaction reference" value={assignForm.transactionReference} onChange={(e) => setAssignForm({ ...assignForm, transactionReference: e.target.value })} />
          <ModalFooter
            onCancel={() => setAssignOpen(false)}
            onConfirm={handleAssign}
            confirmLabel={assignForm.mode === 'renew' ? 'Renew' : 'Assign'}
            loading={submitting}
          />
        </form>
      </Modal>

      <ConfirmationDialog
        open={deactivateOpen}
        title={member.status === 'ACTIVE' ? 'Deactivate member?' : 'Activate member?'}
        message={
          member.status === 'ACTIVE'
            ? `Deactivating ${member.fullName} will keep them on file but they won't be counted as an active member.`
            : `Activating ${member.fullName} will restore them to the active members list.`
        }
        confirmLabel={member.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        loading={deactivating}
        onConfirm={handleDeactivate}
        onCancel={() => setDeactivateOpen(false)}
      />
      <ConfirmationDialog
        open={cancelTarget !== null}
        title="Cancel membership?"
        message={
          <>
            Cancelling <strong>{cancelTarget?.planName}</strong> membership for{' '}
            <strong>{member.fullName}</strong> will mark it as CANCELLED. This cannot be undone.
          </>
        }
        confirmLabel="Cancel Membership"
        loading={deactivating}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

function ContactItem({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 px-3 py-2.5">
      <span className="mt-0.5 text-slate-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <p className="truncate text-sm text-slate-700">{value || '—'}</p>
      </div>
    </div>
  );
}