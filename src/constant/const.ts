/**
 Routing Constants
*/
export const ROUTE_PATH = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  POS: '/pos',
  INVENTORY: '/inventory',
  SETTINGS: '/settings',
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
    INVITE: '/auth/invite',
  }
};
