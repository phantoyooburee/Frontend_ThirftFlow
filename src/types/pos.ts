// TypeScript interfaces matching Backend DTOs for POS and Refunds

export interface OrderItemRequestDto {
  productId: number;
  quantity: number;
}

export interface CheckoutRequest {
  branchId?: number;
  paymentMethod: string;
  specialPrice?: number | null;
  skipPromotion?: boolean;
  slipImage?: File | Blob | null;
  orderItemsJson: string;
  managerPin?: string;
}

export interface CalculateCartRequest {
  items: OrderItemRequestDto[];
  skipPromotion?: boolean;
  specialPrice?: number | null;
}

export interface CartItemPreview {
  productId: number;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  fullLineTotal: number;
  discountedLineTotal: number;
  effectiveUnitPrice?: number;
  effectiveSubTotal?: number;
  appliedPromotionId?: number | null;
}

export interface CartPreviewResponse {
  totalAmount: number;
  discountAmount: number;
  netAmount: number;
  appliedPromotionIds: number[];
  items: CartItemPreview[];
}

export interface RefundItemDto {
  productId: number;
  quantity: number;
}

export interface RefundRequestDto {
  originalOrderId: number;
  managerPin: string;
  reason?: string;
  items: RefundItemDto[];
}

export interface RefundableItem {
  productId: number;
  name: string;
  sku: string;
  purchasedQuantity: number;
  refundedQuantity: number;
  remainingRefundable: number;
  unitPrice: number;
  effectiveUnitPrice?: number;
  subtotal: number;
  effectiveSubTotal?: number;
}

export interface OrderData {
  orderId: number;
  receiptNumber: string;
  totalAmount: number;
  netAmount: number;
  createdAt: string;
  branchName?: string;
  posShiftId?: number | null;
  employeeName?: string;
  items: RefundableItem[];
}

export interface OpenShiftRequest {
  branchId: number;
  startingCash: number;
}

export interface CloseShiftRequest {
  actualCash: number;
  remarks?: string;
}

export interface POSShiftResponse {
  id: number;
  branchId: number;
  startingCash: number;
  expectedCash: number;
  status: string;
  startTime: string;
}
