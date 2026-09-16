import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { plansApi } from '@/services/api';
import { getErrorMessage } from '@/services/http';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal, ModalFooter } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, cn } from '@/utils/format';
import { validatePlanForm } from '@/utils/validation';
import type { MembershipPlan, PlanPayload } from '@/types';

const DURATION_OPTIONS = [
  { value: 'MONTH', label: 'Month(s)' },
  { value: 'YEAR', label: 'Year(s)' },
  { value: 'WEEK', label: 'Week(s)' },
  { value: 'DAY', label: 'Day(s)' },
];

type PlanFormState = {
  name: string;
  duration: string;
  durationUnit: string;
  price: string;
  description: string;
  features: string[];
}

function emptyForm() {
  return { name: '', duration: '1', durationUnit: 'MONTH', price: '', description: '', features: [''] };
}

function planToForm(plan: MembershipPlan | null): PlanFormState {
  if (!plan) return emptyForm();
  return {
    name: plan.name,
    duration: String(plan.duration),
    durationUnit: plan.durationUnit,
    price: String(plan.price),
    description: plan.description ?? '',
    features: plan.features.length > 0 ? plan.features : [''],
  };
}

export default function MembershipPlansPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { success, error: toastError } = useToast();

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const [form, setForm] = useState<PlanFormState>(emptyForm());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<MembershipPlan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MembershipPlan | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setPlans(await plansApi.list());
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load plans. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setEditing(null);
      setForm(emptyForm());
      setFormOpen(true);
      navigate('/plans', { replace: true });
    }
  }, [searchParams, navigate]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (plan: MembershipPlan) => {
    setEditing(plan);
    setForm(planToForm(plan));
    setFormErrors({});
    setFormOpen(true);
  };

  const setFeature = (index: number, value: string) => {
    setForm((current) => {
      const features = [...current.features];
      features[index] = value;
      return { ...current, features };
    });
  };

  const addFeature = () => setForm((current) => ({ ...current, features: [...current.features, ''] }));
  const removeFeature = (index: number) =>
    setForm((current) => ({ ...current, features: current.features.filter((_, i) => i !== index) }));

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    const validation = validatePlanForm(form);
    setFormErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const payload: PlanPayload = {
      name: form.name,
      duration: Number(form.duration),
      durationUnit: form.durationUnit as PlanPayload['durationUnit'],
      price: Number(form.price),
      description: form.description || undefined,
      features: form.features.map((f) => f.trim()).filter(Boolean),
    };

    setSubmitting(true);
    try {
      if (editing) {
        await plansApi.update(editing.id, payload);
        success('Plan updated successfully');
      } else {
        await plansApi.create(payload);
        success('Plan created successfully');
      }
      setFormOpen(false);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to save plan. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async () => {
    if (!toggleTarget) return;
    setBusy(true);
    try {
      if (toggleTarget.active) {
        await plansApi.deactivate(toggleTarget.id);
        success('Plan deactivated');
      } else {
        await plansApi.activate(toggleTarget.id);
        success('Plan activated');
      }
      setToggleTarget(null);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to update plan. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await plansApi.remove(deleteTarget.id);
      success('Plan deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toastError(getErrorMessage(err, 'Unable to delete plan. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const visiblePlans = showInactive ? plans : plans.filter((plan) => plan.active);

  if (loading) return <LoadingSpinner label="Loading plans..." />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={showInactive ? 'primary' : 'secondary'}
            onClick={() => setShowInactive((value) => !value)}
          >
            {showInactive ? 'Showing all plans' : 'Show inactive'}
          </Button>
        </div>
        <Button onClick={openAdd} icon={<Plus className="h-4 w-4" />} className="self-start sm:self-auto">
          Create Plan
        </Button>
      </div>

      {error ? (
        <Card className="p-10 text-center">
          <p className="text-sm text-slate-600">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={load}>Try again</Button>
        </Card>
      ) : visiblePlans.length === 0 ? (
        <Card noPadding>
          <EmptyState
            title="No membership plans yet"
            description="Create plans like Monthly, Quarterly or Yearly to start assigning memberships."
            action={<Button size="sm" onClick={openAdd} icon={<Plus className="h-4 w-4" />}>Create Plan</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePlans.map((plan) => (
            <Card key={plan.id} className={cn('flex flex-col', !plan.active && 'opacity-75')} bodyClassName="flex flex-1 flex-col">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
                    {!plan.active && <Badge tone="slate">INACTIVE</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{plan.durationLabel}</p>
                </div>
                <p className="text-lg font-semibold text-brand-700">{formatCurrency(plan.price)}</p>
              </div>

              {plan.description && <p className="mt-3 text-sm text-slate-600">{plan.description}</p>}

              {plan.features.length > 0 && (
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <Badge tone="blue">{plan.memberCount} member{plan.memberCount === 1 ? '' : 's'}</Badge>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(plan)} icon={<Pencil className="h-4 w-4" />}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setToggleTarget(plan)}
                    icon={<Power className="h-4 w-4" />}
                  >
                    {plan.active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={() => setDeleteTarget(plan)}
                    icon={<Trash2 className="h-4 w-4" />}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Plan — ${editing.name}` : 'Create Membership Plan'}
        size="lg"
        footer={
          <ModalFooter
            onCancel={() => setFormOpen(false)}
            onConfirm={handleSubmit}
            confirmLabel={editing ? 'Save Changes' : 'Create Plan'}
            loading={submitting}
          />
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Plan name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={formErrors.name} placeholder="e.g. Monthly" />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Duration *" type="number" min="1" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} error={formErrors.duration} />
            <Select label="Unit *" options={DURATION_OPTIONS} value={form.durationUnit} onChange={(e) => setForm({ ...form, durationUnit: e.target.value })} className="col-span-2" />
          </div>
          <Input label="Price (₹) *" type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} error={formErrors.price} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

          <div>
            <label className="form-label">Features</label>
            <div className="space-y-2">
              {form.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={feature}
                    onChange={(e) => setFeature(index, e.target.value)}
                    placeholder={`Feature ${index + 1}`}
                  />
                  <Button type="button" size="sm" variant="ghost" className="text-red-500" onClick={() => removeFeature(index)} aria-label="Remove feature">
                    ×
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" size="sm" variant="outline" className="mt-2" onClick={addFeature}>
              + Add feature
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={toggleTarget !== null}
        title={toggleTarget?.active ? 'Deactivate plan?' : 'Activate plan?'}
        message={
          toggleTarget?.active
            ? <>Deactivating <strong>{toggleTarget?.name}</strong> will stop it being offered for new memberships. Existing memberships are unaffected.</>
            : <>Activate <strong>{toggleTarget?.name}</strong> to offer it for new memberships again.</>
        }
        confirmLabel={toggleTarget?.active ? 'Deactivate' : 'Activate'}
        loading={busy}
        onConfirm={handleToggle}
        onCancel={() => setToggleTarget(null)}
      />

      <ConfirmationDialog
        open={deleteTarget !== null}
        title="Delete plan?"
        message={
          <>Delete <strong>{deleteTarget?.name}</strong>? This can only happen if no memberships reference it. Otherwise, deactivate the plan instead.</>
        }
        confirmLabel="Delete Plan"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}