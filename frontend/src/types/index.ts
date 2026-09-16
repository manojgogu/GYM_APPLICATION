export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export type UserRole = 'ADMIN' | 'MANAGER' | 'TRAINER';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  gymId: number;
  gymName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  gymName: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
}

// ---------------------------------------------------------------------------
// Members
// ---------------------------------------------------------------------------

export type MemberStatus = 'ACTIVE' | 'INACTIVE';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface MemberSummary {
  id: number;
  memberCode: string;
  fullName: string;
  phone: string;
  email?: string;
  joiningDate: string;
  status: MemberStatus;
  membershipId?: number;
  planName?: string;
  membershipStartDate?: string;
  membershipExpiryDate?: string;
  membershipStatus?: string;
  lastPaymentAmount?: number;
}

export interface MembershipInfo {
  membershipId: number;
  planName: string;
  startDate: string;
  expiryDate: string;
  status: string;
  daysRemaining: number;
  amount: number;
}

export interface Member {
  id: number;
  memberCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone: string;
  dateOfBirth?: string;
  gender?: Gender;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  photoUrl?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  joiningDate: string;
  status: MemberStatus;
  notes?: string;
  memberships: MembershipInfo[];
  totalSpent: number;
}

export interface MemberPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  dateOfBirth?: string;
  gender?: Gender;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  photoUrl?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  joiningDate?: string;
  status?: MemberStatus;
  notes?: string;
}

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export type DurationUnit = 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';

export interface MembershipPlan {
  id: number;
  name: string;
  duration: number;
  durationUnit: DurationUnit;
  durationLabel: string;
  price: number;
  description?: string;
  features: string[];
  active: boolean;
  memberCount: number;
}

export interface PlanPayload {
  name: string;
  duration: number;
  durationUnit: DurationUnit;
  price: number;
  description?: string;
  features: string[];
  active?: boolean;
}

// ---------------------------------------------------------------------------
// Memberships
// ---------------------------------------------------------------------------

export type MembershipStatus = 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED' | 'CANCELLED';

export interface Membership {
  id: number;
  memberId: number;
  memberCode: string;
  memberName: string;
  memberPhone: string;
  planId: number;
  planName: string;
  startDate: string;
  expiryDate: string;
  amount: number;
  status: MembershipStatus;
  daysRemaining: number;
  renewedToId?: number;
}

export interface MembershipPayload {
  memberId: number;
  planId: number;
  startDate: string;
  amount?: number;
  payment?: {
    paymentMethod?: string;
    transactionReference?: string;
    notes?: string;
  };
}

export interface RenewPayload {
  planId: number;
  startDate: string;
  amount?: number;
  paymentMethod?: string;
  transactionReference?: string;
  notes?: string;
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'BANK_TRANSFER';

export interface Payment {
  id: number;
  paymentCode: string;
  memberId: number;
  memberCode: string;
  memberName: string;
  memberPhone: string;
  membershipId?: number;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  notes?: string;
  receivedByName?: string;
  createdAt: string;
}

export interface PaymentPayload {
  memberId: number;
  membershipId?: number;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  notes?: string;
}

export interface PaymentSummary {
  todayAmount: number;
  weekAmount: number;
  monthAmount: number;
  totalRevenue: number;
  todayCount: number;
  weekCount: number;
  monthCount: number;
  totalCount: number;
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  expiredMembers: number;
  expiringSoon: number;
  newMembersThisMonth: number;
  activeMemberships: number;
  totalRevenue: number;
  currentMonthRevenue: number;
  currentWeekRevenue: number;
  todayRevenue: number;
}

export interface RevenuePoint {
  period: string;
  revenue: number;
}

export interface ExpiringMembership {
  membershipId: number;
  memberId: number;
  memberCode: string;
  memberName: string;
  memberPhone: string;
  planName: string;
  expiryDate: string;
  daysRemaining: number;
}

export interface StatusOverview {
  active: number;
  expiringSoon: number;
  expired: number;
  cancelled: number;
}

export interface AppNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: number;
  userName: string;
  actionType: string;
  description: string;
  entityType?: string;
  entityId?: number;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export interface ReportSummary {
  totalMembers: number;
  activeMembers: number;
  expiredMembers: number;
  newMembers: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  totalPayments: number;
  averagePayment: number;
}

export interface PlanStat {
  planId: number;
  planName: string;
  activeMemberships: number;
  totalMemberships: number;
  revenue: number;
}

export interface PaymentMethodStat {
  paymentMethod: string;
  count: number;
  amount: number;
}

export interface ReportData {
  summary: ReportSummary;
  monthlyRevenue: RevenuePoint[];
  planStats: PlanStat[];
  paymentMethodStats: PaymentMethodStat[];
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface Settings {
  gym: {
    id: number;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    currency: string;
    dateFormat: string;
  };
  profile: {
    id: number;
    name: string;
    email: string;
    phone?: string;
    role: string;
  };
  app: {
    currency: string;
    dateFormat: string;
    expiringSoonNotification: boolean;
    expiredNotification: boolean;
    paymentNotification: boolean;
  };
}

// ---------------------------------------------------------------------------
// API error
// ---------------------------------------------------------------------------

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: string[];
}