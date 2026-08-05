import api from './api';

export interface ApiResponse<T> {
  result: {
    isSuccess: boolean;
    status: string;
    message?: string;
    value?: string;
    code?: string;
    showText?: string;
  };
  data: T;
}

const POS_API = '/pos';

import type { 
  CalculateCartRequest, 
  CartPreviewResponse,
  OpenShiftRequest,
  CloseShiftRequest,
  POSShiftResponse
} from '../types/pos';
export type * from '../types/pos';

export const posService = {
  checkout: async (formData: FormData) => {
    const response = await api.post<ApiResponse<any>>(`${POS_API}/checkout`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  searchOrderByReceipt: async (receiptNumber: string) => {
    const response = await api.get<ApiResponse<any>>(`${POS_API}/orders/search?receiptNumber=${receiptNumber}`);
    return response.data;
  },
  processRefund: async (data: any) => {
    const response = await api.post<ApiResponse<any>>(`${POS_API}/refund`, data);
    return response.data;
  },
  calculateCart: async (request: CalculateCartRequest) => {
    const response = await api.post<ApiResponse<CartPreviewResponse>>(`${POS_API}/calculate-cart`, request);
    return response.data;
  },
  getActiveShift: async (branchId: number) => {
    const response = await api.get<ApiResponse<POSShiftResponse>>(`${POS_API}/shift/${branchId}`);
    return response.data;
  },
  openShift: async (data: OpenShiftRequest) => {
    const response = await api.post<ApiResponse<{ shiftId: number, message: string }>>(`${POS_API}/shift/open`, data);
    return response.data;
  },
  closeShift: async (shiftId: number, data: CloseShiftRequest) => {
    const response = await api.post<ApiResponse<any>>(`${POS_API}/shift/close?shiftId=${shiftId}`, data);
    return response.data;
  },
  addCashTransaction: async (branchId: number, data: { TransactionType: string, Amount: number, Remarks?: string, ManagerPin?: string }) => {
    const response = await api.post<ApiResponse<any>>(`${POS_API}/shift/${branchId}/cash-transaction`, data);
    return response.data;
  }
};
