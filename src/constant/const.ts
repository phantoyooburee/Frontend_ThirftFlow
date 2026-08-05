/**
 Routing Constants
*/
export const ROUTE_PATH = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  POS: '/pos',
  REFUNDS: '/refunds',
  INVENTORY: '/inventory',
  PROMOTIONS: '/promotions',
  SETTINGS: '/settings',
  AUDIT_LOGS: '/audit-logs',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
};

/**
 * API Endpoints
 */
export const API_PATH = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    SYSTEM_STATUS: '/auth/system-status',
    INVITATION: (token: string) => `/auth/invitation/${token}`,
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    PROFILE: '/auth/Profile',
    UPDATE_PROFILE: '/auth/profile',
    INVITE: '/auth/invite',
    EMPLOYEES: '/auth/Employees',
    CHANGE_PASSWORD: '/auth/change-password',
    CHANGE_PIN: '/auth/change-pin',
    RESET_PIN_WITH_PASSWORD: '/auth/reset-pin-with-password',
    ADMIN_FORCE_RESET_PIN: (id: number) => `/auth/admin-force-reset-pin/${id}`,
    CHANGE_ROLE: (id: number) => `/auth/change-role/${id}`,
    TOGGLE_ACTIVE: (id: number) => `/auth/toggle-active/${id}`,
  },
  PROMOTIONS: '/Promotion/Promotions',
  AUDIT_LOGS: '/AuditLog',
};
