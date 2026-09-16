const INDIAN_PHONE = /^[6-9]\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN = /^\d{6}$/;

export function isRequired(value: string | number | null | undefined): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
}

export function isValidPhone(value: string): boolean {
  const cleaned = value.trim().replace(/[-\s]/g, '');
  return INDIAN_PHONE.test(cleaned);
}

export function isValidEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export function isValidPin(value: string): boolean {
  return PIN.test(value.trim());
}

export function isValidDate(value: string): boolean {
  if (!value) return false;
  const d = new Date(value + 'T00:00:00');
  return !isNaN(d.getTime());
}

export function validateMemberForm(values: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isRequired(values.firstName as string)) errors.firstName = 'First name is required';
  if (!isRequired(values.lastName as string)) errors.lastName = 'Last name is required';
  if (!isRequired(values.phone as string)) {
    errors.phone = 'Phone number is required';
  } else if (!isValidPhone(values.phone as string)) {
    errors.phone = 'Enter a valid Indian phone number';
  }
  if (values.email && !isValidEmail(values.email as string)) {
    errors.email = 'Enter a valid email address';
  }
  if (values.emergencyContactPhone && !isValidPhone(values.emergencyContactPhone as string)) {
    errors.emergencyContactPhone = 'Enter a valid Indian phone number';
  }
  if (values.pinCode && !isValidPin(values.pinCode as string)) {
    errors.pinCode = 'PIN code must be 6 digits';
  }
  if (!isRequired(values.joiningDate as string)) errors.joiningDate = 'Joining date is required';
  return errors;
}

export function validatePlanForm(values: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isRequired(values.name as string)) errors.name = 'Plan name is required';
  const duration = Number(values.duration);
  if (!duration || duration < 1) errors.duration = 'Duration must be at least 1';
  const price = Number(values.price);
  if (!isRequired(values.price as number)) {
    errors.price = 'Price is required';
  } else if (!(price > 0)) {
    errors.price = 'Price must be greater than 0';
  }
  return errors;
}

export function validateLoginForm(values: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isRequired(values.email as string)) {
    errors.email = 'Email is required';
  } else if (!isValidEmail(values.email as string)) {
    errors.email = 'Enter a valid email address';
  }
  if (!isRequired(values.password as string)) errors.password = 'Password is required';
  return errors;
}

export function validatePaymentForm(values: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isRequired(values.memberId as number)) errors.memberId = 'Member is required';
  const amount = Number(values.amount);
  if (!isRequired(values.amount as number)) {
    errors.amount = 'Amount is required';
  } else if (!(amount > 0)) {
    errors.amount = 'Amount must be greater than 0';
  }
  if (!isRequired(values.paymentDate as string)) errors.paymentDate = 'Payment date is required';
  if (!isRequired(values.paymentMethod as string)) errors.paymentMethod = 'Payment method is required';
  return errors;
}

export function validateMembershipForm(values: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!isRequired(values.memberId as number)) errors.memberId = 'Member is required';
  if (!isRequired(values.planId as number)) errors.planId = 'Plan is required';
  if (!isRequired(values.startDate as string)) {
    errors.startDate = 'Start date is required';
  } else {
    const start = new Date((values.startDate as string) + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start.getTime() > today.getTime()) errors.startDate = 'Start date cannot be in the future';
  }
  const amount = Number(values.amount);
  if (values.amount !== undefined && values.amount !== null && values.amount !== '' && !(amount > 0)) {
    errors.amount = 'Amount must be greater than 0';
  }
  return errors;
}

export function errorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const p = payload as { message?: string; fieldErrors?: string[] };
    if (p.fieldErrors && p.fieldErrors.length > 0) return p.fieldErrors[0];
    if (p.message) return p.message;
  }
  return fallback;
}