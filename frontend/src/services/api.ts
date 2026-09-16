import { http } from './http';
import type {
  ApiResponse,
  AuthResponse,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  Member,
  MemberPayload,
  MemberSummary,
  MembershipPlan,
  PlanPayload,
  Membership,
  MembershipPayload,
  RenewPayload,
  Payment,
  PaymentPayload,
  PaymentSummary,
  PagedResponse,
  DashboardStats,
  RevenuePoint,
  ExpiringMembership,
  StatusOverview,
  AppNotification,
  ActivityLog,
  ReportData,
  Settings,
} from '@/types';

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const authApi = {
  login: (payload: LoginRequest) =>
    http.post<ApiResponse<AuthResponse>>('/auth/login', payload).then((r) => r.data.data),
  register: (payload: RegisterRequest) =>
    http.post<ApiResponse<AuthResponse>>('/auth/register', payload).then((r) => r.data.data),
  me: async () => http.get<ApiResponse<AuthUser>>('/auth/me').then((r) => r.data.data),
  logout: async () => {
    try {
      await http.post('/auth/logout');
    } catch {
      // logout is best-effort: clear local tokens regardless
    }
  },
};

// ---------------------------------------------------------------------------
// Members
// ---------------------------------------------------------------------------

export interface MemberQuery {
  search?: string;
  status?: string;
  planId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

export const membersApi = {
  list: (q: MemberQuery = {}) =>
    http
      .get<ApiResponse<PagedResponse<MemberSummary>>>('/members', { params: q })
      .then((r) => r.data.data),
  get: (id: number) => http.get<ApiResponse<Member>>(`/members/${id}`).then((r) => r.data.data),
  create: (payload: MemberPayload) =>
    http.post<ApiResponse<Member>>('/members', payload).then((r) => r.data.data),
  update: (id: number, payload: MemberPayload) =>
    http.put<ApiResponse<Member>>(`/members/${id}`, payload).then((r) => r.data.data),
  deactivate: (id: number) => http.patch<ApiResponse<unknown>>(`/members/${id}/deactivate`),
  activate: (id: number) => http.patch<ApiResponse<unknown>>(`/members/${id}/activate`),
  remove: (id: number) => http.delete<ApiResponse<unknown>>(`/members/${id}`),
};

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export const plansApi = {
  list: (activeOnly = false) =>
    http
      .get<ApiResponse<MembershipPlan[]>>('/membership-plans', {
        params: { activeOnly },
      })
      .then((r) => r.data.data),
  create: (payload: PlanPayload) =>
    http.post<ApiResponse<MembershipPlan>>('/membership-plans', payload).then((r) => r.data.data),
  update: (id: number, payload: PlanPayload) =>
    http.put<ApiResponse<MembershipPlan>>(`/membership-plans/${id}`, payload).then((r) => r.data.data),
  activate: (id: number) => http.patch<ApiResponse<unknown>>(`/membership-plans/${id}/activate`),
  deactivate: (id: number) => http.patch<ApiResponse<unknown>>(`/membership-plans/${id}/deactivate`),
  remove: (id: number) => http.delete<ApiResponse<unknown>>(`/membership-plans/${id}`),
};

// ---------------------------------------------------------------------------
// Memberships
// ---------------------------------------------------------------------------

export interface MembershipQuery {
  search?: string;
  status?: string;
  planId?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

export const membershipsApi = {
  list: (q: MembershipQuery = {}) =>
    http
      .get<ApiResponse<PagedResponse<Membership>>>('/memberships', { params: q })
      .then((r) => r.data.data),
  history: (memberId: number) =>
    http.get<ApiResponse<Membership[]>>(`/memberships/member/${memberId}`).then((r) => r.data.data),
  create: (payload: MembershipPayload) =>
    http.post<ApiResponse<Membership>>('/memberships', payload).then((r) => r.data.data),
  renew: (id: number, payload: RenewPayload) =>
    http
      .post<ApiResponse<Membership>>(`/memberships/${id}/renew`, payload)
      .then((r) => r.data.data),
  cancel: (id: number) => http.post<ApiResponse<unknown>>(`/memberships/${id}/cancel`),
};

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

export interface PaymentQuery {
  search?: string;
  paymentMethod?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

export const paymentsApi = {
  list: (q: PaymentQuery = {}) =>
    http
      .get<ApiResponse<PagedResponse<Payment>>>('/payments', { params: q })
      .then((r) => r.data.data),
  summary: () => http.get<ApiResponse<PaymentSummary>>('/payments/summary').then((r) => r.data.data),
  get: (id: number) => http.get<ApiResponse<Payment>>(`/payments/${id}`).then((r) => r.data.data),
  create: (payload: PaymentPayload) =>
    http.post<ApiResponse<Payment>>('/payments', payload).then((r) => r.data.data),
};

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export const dashboardApi = {
  statistics: () =>
    http.get<ApiResponse<DashboardStats>>('/dashboard/statistics').then((r) => r.data.data),
  revenue: () =>
    http.get<ApiResponse<RevenuePoint[]>>('/dashboard/revenue').then((r) => r.data.data),
  recentPayments: () =>
    http.get<ApiResponse<Payment[]>>('/dashboard/recent-payments').then((r) => r.data.data),
  expiringMemberships: () =>
    http.get<ApiResponse<ExpiringMembership[]>>('/dashboard/expiring-memberships').then((r) => r.data.data),
  statusOverview: () =>
    http.get<ApiResponse<StatusOverview>>('/dashboard/status-overview').then((r) => r.data.data),
  notifications: () =>
    http.get<ApiResponse<AppNotification[]>>('/dashboard/notifications').then((r) => r.data.data),
  unreadNotifications: () =>
    http.get<ApiResponse<number>>('/dashboard/notifications/unread-count').then((r) => r.data.data),
  markAllNotificationsRead: () =>
    http.post<ApiResponse<unknown>>('/dashboard/notifications/read-all'),
  activityLogs: (limit = 20) =>
    http
      .get<ApiResponse<ActivityLog[]>>('/dashboard/activity-logs', { params: { limit } })
      .then((r) => r.data.data),
};

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export const reportsApi = {
  get: (from?: string, to?: string) =>
    http
      .get<ApiResponse<ReportData>>('/reports', { params: { from, to } })
      .then((r) => r.data.data),
  exportCsv: async (from?: string, to?: string, fileName = 'report.csv') => {
    const { data } = await http.get<Blob>('/reports/export/csv', {
      params: { from, to },
      responseType: 'blob',
    });
    downloadBlob(data, fileName, 'text/csv');
  },
  exportPdf: async (from?: string, to?: string, fileName = 'report.pdf') => {
    const { data } = await http.get<Blob>('/reports/export/pdf', {
      params: { from, to },
      responseType: 'blob',
    });
    downloadBlob(data, fileName, 'application/pdf');
  },
};

function downloadBlob(blob: Blob, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([blob], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export interface GymSettingsPayload {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
}

export interface ProfilePayload {
  name: string;
  email: string;
  phone?: string;
}

export interface AppSettingsPayload {
  currency: string;
  dateFormat: string;
  expiringSoonNotification: boolean;
  expiredNotification: boolean;
  paymentNotification: boolean;
}

export const settingsApi = {
  get: () => http.get<ApiResponse<Settings>>('/settings').then((r) => r.data.data),
  updateGym: (payload: GymSettingsPayload) =>
    http.put<ApiResponse<Settings['gym']>>('/settings/gym', payload).then((r) => r.data.data),
  updateProfile: (payload: ProfilePayload) =>
    http.put<ApiResponse<Settings['profile']>>('/settings/profile', payload).then((r) => r.data.data),
  updateApp: (payload: AppSettingsPayload) =>
    http.put<ApiResponse<Settings['app']>>('/settings/app', payload).then((r) => r.data.data),
};