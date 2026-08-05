import api from './api';
import type { SalesHistoryQueryDto, PaginatedOrderResponseDto, OrderDetailResponseDto } from '../types/salesHistory';
import type { EmployeeSummaryDto, ResultListReply } from '../types/auth';

export * from '../types/salesHistory';
export type { EmployeeSummaryDto };

export interface ApiResponse<T> {
  result?: {
    isSuccess?: boolean;
    status?: string;
    message?: string;
    code?: string;
    value?: string;
  };
  data: T;
  status?: number;
}

const SALES_HISTORY_API = '/SalesHistory';

export const salesHistoryService = {
  getSalesHistory: async (params: SalesHistoryQueryDto) => {
    // Clean up undefined/empty params before sending
    const cleanedParams: Record<string, any> = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        cleanedParams[key] = value;
      }
    });
    const response = await api.get<ApiResponse<PaginatedOrderResponseDto>>(`${SALES_HISTORY_API}/SalesHistory`, { params: cleanedParams });
    return response.data;
  },
  getOrderDetail: async (id: number) => {
    const response = await api.get<ApiResponse<OrderDetailResponseDto>>(`${SALES_HISTORY_API}/SalesHistory/${id}`);
    return response.data;
  },
  getEmployees: async () => {
    const response = await api.get<ResultListReply<EmployeeSummaryDto[]>>('/auth/Employees');
    return response.data;
  },
  getBranches: async () => {
    const response = await api.get<ResultListReply<any[]>>('/Store/branches');
    return response.data;
  },
  getPOSShifts: async (branchId?: number) => {
    const params: Record<string, any> = { page: 1, pageSize: 50 };
    if (branchId) params.branchId = branchId;
    const response = await api.get<any>('/AuditLog/shiftLogs', { params });
    const items = response.data?.data?.items || response.data?.items || response.data?.data || [];
    return { data: Array.isArray(items) ? items : [] };
  },
  uploadSlip: async (orderId: number, file: File) => {
    const formData = new FormData();
    formData.append('orderId', String(orderId));
    formData.append('slipImage', file);
    const response = await api.patch<ApiResponse<any>>(`/POS/uploadSlipLater`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }
};
