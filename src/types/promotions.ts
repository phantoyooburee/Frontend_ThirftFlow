/**
 * TypeScript interfaces matching Backend DTOs for Promotions Management
 */

export interface PromotionRequestDto {
  name: string;
  description?: string;
  promotionType: 'PERCENT' | 'BUNDLE';
  discountValue: number;
  conditionQuantity?: number | null;
  bundlePrice?: number | null;
  applicableProductLotId?: number | null;
  applicableCategoryId?: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface PromotionResponseDto {
  id: number;
  name: string;
  description?: string;
  promotionType: string; // 'PERCENT' | 'BUNDLE'
  discountValue: number;
  conditionQuantity?: number | null;
  bundlePrice?: number | null;
  applicableProductLotId?: number | null;
  applicableCategoryId?: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
