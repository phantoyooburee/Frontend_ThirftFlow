import api from './api';
import { API_PATH } from '../constant';
import type { PromotionRequestDto, PromotionResponseDto } from '../types/promotions';

export interface ApiResponse<T> {
  result: {
    isSuccess: boolean;
    status: string;
    message?: string;
  };
  data: T;
}

export const promotionService = {
  getAllPromotions: async (onlyActive: boolean = false) => {
    const response = await api.get<ApiResponse<PromotionResponseDto[]>>(API_PATH.PROMOTIONS, {
      params: { onlyActive }
    });
    return response.data;
  },

  createPromotion: async (data: PromotionRequestDto) => {
    const response = await api.post<ApiResponse<PromotionResponseDto>>(API_PATH.PROMOTIONS, data);
    return response.data;
  },

  updatePromotion: async (id: number, data: PromotionRequestDto) => {
    const response = await api.put<ApiResponse<PromotionResponseDto>>(`${API_PATH.PROMOTIONS}/${id}`, data);
    return response.data;
  },

  togglePromotionActive: async (id: number, employeeId?: number) => {
    const response = await api.patch<ApiResponse<string>>(`${API_PATH.PROMOTIONS}/${id}`, {
      params: { employeeId }
    });
    return response.data;
  },

  deletePromotion: async (id: number, employeeId?: number) => {
    const response = await api.patch<ApiResponse<string>>(`${API_PATH.PROMOTIONS}/${id}`, {
      params: { employeeId }
    });
    return response.data;
  }
};
