export interface SalesHistoryModels {
}

export interface BranchSummaryDto {
  id: number;
  branchName: string;
  branchCode?: string;
}

export interface POSShiftSummaryDto {
  id: number;
  shiftNumber?: string;
  openedAt?: string;
  startTime?: string;
  status?: string;
  branchId?: number;
  employeeName?: string;
}

export interface SalesHistoryQueryDto {
  page?: number;
  pageSize?: number;
  searchReceipt?: string;
  startDate?: string;
  endDate?: string;
  employeeId?: number;
  status?: string;
  paymentMethod?: string;
  branchId?: number;
  posShiftId?: number;
}

export interface OrderSummaryDto {
  orderId: number;
  receiptNumber: string;
  createdAt: string;
  employeeName: string;
  totalAmount: number;
  discountAmount: number;
  netAmount: number;
  paymentMethod: string;
  paymentSlipUrl?: string | null;
  status: string;
  hasRefunds: boolean;
  branchName?: string;
  posShiftId?: number | null;
}

export interface PaginatedOrderResponseDto {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  items: OrderSummaryDto[];
}

export interface OrderItemDetailDto {
  productId: number;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

export interface RefundHistoryItemDto {
  refundId: number;
  productId: number;
  approvedByName: string;
  refundedQuantity: number;
  refundAmount: number;
  reason: string;
  createdAt: string;
}

export interface OrderDetailResponseDto {
  orderId: number;
  receiptNumber: string;
  status: string;
  paymentMethod: string;
  paymentSlipUrl?: string;
  createdAt: string;
  totalAmount: number;
  discountAmount: number;
  netAmount: number;
  employeeName: string;
  approvedByName?: string;
  promotionName?: string;
  appliedPromotionIds?: number[];
  isSpecialPrice?: boolean;
  branchName?: string;
  posShiftId?: number | null;
  items: OrderItemDetailDto[];
  refundHistory: RefundHistoryItemDto[];
}
