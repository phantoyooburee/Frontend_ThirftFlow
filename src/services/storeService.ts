import api from './api';
import type { ApiResponse } from './posService';
import type { 
  BranchResponse, 
  BranchDto, 
  StoreProfileResponse, 
  StoreProfileDto 
} from '../types/store';

const STORE_API = '/Store';

export const storeService = {
  getStoreProfile: async () => {
    const response = await api.get<ApiResponse<StoreProfileResponse>>(`${STORE_API}/storeprofile`);
    return response.data;
  },
  updateStoreProfile: async (data: StoreProfileDto) => {
    const formData = new FormData();
    formData.append('StoreName', data.storeName || '');
    formData.append('Address', data.address || '');
    formData.append('Phone', data.phone || '');
    formData.append('TaxId', data.taxId || '');
    formData.append('ReceiptFooter', data.receiptFooter || '');
    if (data.imageFile) {
      formData.append('ImageFile', data.imageFile);
    }
    const response = await api.patch<ApiResponse<StoreProfileResponse>>(`${STORE_API}/storeprofile`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  getAllBranches: async () => {
    const response = await api.get<ApiResponse<BranchResponse[]>>(`${STORE_API}/branches`);
    return response.data;
  },
  createBranch: async (data: BranchDto) => {
    const response = await api.post<ApiResponse<BranchResponse>>(`${STORE_API}/branches`, data);
    return response.data;
  },
  updateBranch: async (id: number, data: BranchDto) => {
    const response = await api.patch<ApiResponse<BranchResponse>>(`${STORE_API}/branches?id=${id}`, data);
    return response.data;
  },
  toggleBranchActive: async (id: number) => {
    const response = await api.patch<ApiResponse<any>>(`${STORE_API}/branches/${id}`);
    return response.data;
  }
};
