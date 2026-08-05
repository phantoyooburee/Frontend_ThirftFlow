import api from './api';
import { API_PATH } from '../constant';
import type {
  ResultListReply,
  EmployeeSummaryDto,
  EmployeeUpdateRequest,
  ChangePasswordRequest,
  ChagePinRequest,
  ResetPinWithPasswordRequest,
  AdminForceResetPinRequest,
  ChangeRoleRequest
} from '../types/auth';

export const authService = {
  getEmployees: async () => {
    const response = await api.get<ResultListReply<EmployeeSummaryDto[]>>(API_PATH.AUTH.EMPLOYEES);
    return response.data;
  },

  updateProfile: async (data: EmployeeUpdateRequest) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.UPDATE_PROFILE, data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordRequest) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.CHANGE_PASSWORD, data);
    return response.data;
  },

  changePin: async (data: ChagePinRequest) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.CHANGE_PIN, data);
    return response.data;
  },

  resetPinWithPassword: async (data: ResetPinWithPasswordRequest) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.RESET_PIN_WITH_PASSWORD, data);
    return response.data;
  },

  adminForceResetPin: async (employeeId: number, data: AdminForceResetPinRequest) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.ADMIN_FORCE_RESET_PIN(employeeId), data);
    return response.data;
  },

  changeRole: async (employeeId: number, data: ChangeRoleRequest) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.CHANGE_ROLE(employeeId), data);
    return response.data;
  },

  toggleActive: async (employeeId: number) => {
    const response = await api.patch<ResultListReply<string>>(API_PATH.AUTH.TOGGLE_ACTIVE(employeeId));
    return response.data;
  }
};
