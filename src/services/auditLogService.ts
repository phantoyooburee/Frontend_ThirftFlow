import api from './api';
import type {
  AuthLogResponse,
  InventoryLogResponse,
  SystemActionLogResponse,
  RefundLogResponse,
  POSShiftLogResponse,
  LogQueryRequest,
  PagedLogResponse
} from '../types/auditLogs';
import type { EmployeeSummaryDto, ResultListReply } from '../types/auth';

export * from '../types/auditLogs';

export interface ApiResponse<T> {
  result?: {
    code?: string;
    value?: string;
    description?: string;
    showText?: string;
  };
  data: T;
  status?: number | null;
}

const AUDIT_LOG_API = '/AuditLog';

const cleanParams = (params: Record<string, any>) => {
  const cleaned: Record<string, any> = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

export const auditLogService = {
  getAuthLogs: async (params: LogQueryRequest): Promise<PagedLogResponse<AuthLogResponse>> => {
    const response = await api.get<ApiResponse<PagedLogResponse<AuthLogResponse>>>(`${AUDIT_LOG_API}/authLogs`, {
      params: cleanParams(params)
    });
    return response.data.data || (response.data as any);
  },

  getSystemActionLogs: async (params: LogQueryRequest): Promise<PagedLogResponse<SystemActionLogResponse>> => {
    const response = await api.get<ApiResponse<PagedLogResponse<SystemActionLogResponse>>>(`${AUDIT_LOG_API}/systemActionLogs`, {
      params: cleanParams(params)
    });
    return response.data.data || (response.data as any);
  },

  getInventoryLogs: async (params: LogQueryRequest): Promise<PagedLogResponse<InventoryLogResponse>> => {
    const response = await api.get<ApiResponse<PagedLogResponse<InventoryLogResponse>>>(`${AUDIT_LOG_API}/inventoryLogs`, {
      params: cleanParams(params)
    });
    return response.data.data || (response.data as any);
  },

  getRefundLogs: async (params: LogQueryRequest): Promise<PagedLogResponse<RefundLogResponse>> => {
    const response = await api.get<ApiResponse<PagedLogResponse<RefundLogResponse>>>(`${AUDIT_LOG_API}/refundLogs`, {
      params: cleanParams(params)
    });
    return response.data.data || (response.data as any);
  },

  getPOSShiftLogs: async (params: LogQueryRequest & { branchId?: number }): Promise<PagedLogResponse<POSShiftLogResponse>> => {
    const response = await api.get<ApiResponse<PagedLogResponse<POSShiftLogResponse>>>(`${AUDIT_LOG_API}/shiftLogs`, {
      params: cleanParams(params)
    });
    return response.data.data || (response.data as any);
  },

  getEmployees: async (): Promise<EmployeeSummaryDto[]> => {
    const response = await api.get<ResultListReply<EmployeeSummaryDto[]>>('/auth/Employees');
    return response.data.data || (response.data as any) || [];
  }
};
