import { useEffect, useState, type FormEvent } from 'react';
import { Modal, ModalFooter } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { validateMemberForm } from '@/utils/validation';
import { todayISO } from '@/utils/format';
import type { Member, MemberPayload } from '@/types';

interface MemberFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: MemberPayload) => Promise<void>;
  member?: Member | null;
  submitting?: boolean;
}

const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

function toForm(member: Member | null | undefined) {
  if (!member) {
    return {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      address: '',
      city: '',
      state: '',
      pinCode: '',
      photoUrl: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      joiningDate: todayISO(),
      status: 'ACTIVE',
      notes: '',
    };
  }
  return {
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email ?? '',
    phone: member.phone,
    dateOfBirth: member.dateOfBirth ?? '',
    gender: member.gender ?? '',
    address: member.address ?? '',
    city: member.city ?? '',
    state: member.state ?? '',
    pinCode: member.pinCode ?? '',
    photoUrl: member.photoUrl ?? '',
    emergencyContactName: member.emergencyContactName ?? '',
    emergencyContactPhone: member.emergencyContactPhone ?? '',
    joiningDate: member.joiningDate ?? todayISO(),
    status: member.status,
    notes: member.notes ?? '',
  };
}

export function MemberFormModal({ open, onClose, onSubmit, member, submitting }: MemberFormModalProps) {
  const [form, setForm] = useState(toForm(null));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setForm(toForm(member));
      setErrors({});
    }
  }, [open, member]);

  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    const validation = validateMemberForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const payload: MemberPayload = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email || undefined,
      phone: form.phone,
      dateOfBirth: form.dateOfBirth || undefined,
      gender: (form.gender as MemberPayload['gender']) || undefined,
      address: form.address || undefined,
      city: form.city || undefined,
      state: form.state || undefined,
      pinCode: form.pinCode || undefined,
      photoUrl: form.photoUrl || undefined,
      emergencyContactName: form.emergencyContactName || undefined,
      emergencyContactPhone: form.emergencyContactPhone || undefined,
      joiningDate: form.joiningDate || undefined,
      status: (form.status as MemberPayload['status']) || undefined,
      notes: form.notes || undefined,
    };
    await onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={member ? `Edit Member — ${member.fullName}` : 'Add Member'}
      description={member ? `Member ID: ${member.memberCode}` : 'Register a new gym member'}
      size="lg"
      footer={
        <ModalFooter
          onCancel={onClose}
          onConfirm={handleSubmit}
          confirmLabel={member ? 'Save Changes' : 'Add Member'}
          loading={submitting}
        />
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Personal details</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="First name *" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} error={errors.firstName} />
            <Input label="Last name *" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} error={errors.lastName} />
            <Input label="Phone number *" value={form.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} hint="10-digit Indian mobile number" inputMode="tel" />
            <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} />
            <Input label="Date of birth" type="date" value={form.dateOfBirth} onChange={(e) => set('dateOfBirth', e.target.value)} />
            <Select label="Gender" options={GENDER_OPTIONS} placeholder="Select gender" value={form.gender} onChange={(e) => set('gender', e.target.value)} />
          </div>
        </section>

        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Contact</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="City" value={form.city} onChange={(e) => set('city', e.target.value)} />
              <Input label="State" value={form.state} onChange={(e) => set('state', e.target.value)} />
            </div>
            <Input label="PIN code" value={form.pinCode} onChange={(e) => set('pinCode', e.target.value)} error={errors.pinCode} />
            <Input label="Emergency contact name" value={form.emergencyContactName} onChange={(e) => set('emergencyContactName', e.target.value)} />
            <Input label="Emergency contact phone" value={form.emergencyContactPhone} onChange={(e) => set('emergencyContactPhone', e.target.value)} error={errors.emergencyContactPhone} inputMode="tel" />
          </div>
        </section>

        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Membership meta</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Joining date *" type="date" value={form.joiningDate} onChange={(e) => set('joiningDate', e.target.value)} error={errors.joiningDate} />
            <Select label="Status" options={STATUS_OPTIONS} value={form.status} onChange={(e) => set('status', e.target.value)} />
          </div>
          <div className="mt-4">
            <Textarea label="Notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
        </section>
      </form>
    </Modal>
  );
}