import { Badge, type BadgeTone } from './Badge';

export function membershipTone(status?: string): BadgeTone {
  switch (status) {
    case 'ACTIVE':
      return 'green';
    case 'EXPIRING_SOON':
      return 'amber';
    case 'EXPIRED':
      return 'red';
    case 'CANCELLED':
      return 'slate';
    default:
      return 'slate';
  }
}

export function membershipLabel(status?: string): string {
  switch (status) {
    case 'EXPIRING_SOON':
      return 'EXPIRING SOON';
    case 'CANCELLED':
      return 'CANCELLED';
    default:
      return status ?? '—';
  }
}

export function MemberStatusBadge({ status }: { status?: string }) {
  const active = status === 'ACTIVE';
  return <Badge tone={active ? 'green' : 'slate'}>{active ? 'ACTIVE' : 'INACTIVE'}</Badge>;
}

export function MembershipStatusBadge({ status }: { status?: string }) {
  return <Badge tone={membershipTone(status)}>{membershipLabel(status)}</Badge>;
}

export function PaymentMethodLabel({ method }: { method?: string }) {
  switch (method) {
    case 'CASH':
      return 'Cash';
    case 'UPI':
      return 'UPI';
    case 'CARD':
      return 'Card';
    case 'BANK_TRANSFER':
      return 'Bank Transfer';
    default:
      return method ?? '—';
  }
}