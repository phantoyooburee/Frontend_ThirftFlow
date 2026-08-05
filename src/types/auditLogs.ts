export interface AuthLogResponse {
  id: number;
  timestamp: string;
  action: string;
  actorName?: string;
  employeeName?: string;
  targetEmail?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
}

export interface InventoryLogResponse {
  id: number;
  createdAt: string;
  employeeId: number;
  employeeName: string;
  productId: number;
  productName: string;
  productSKU: string;
  actionType: string;
  quantityChanged: number;
  note?: string;
}

export interface SystemActionLogResponse {
  id: number;
  createdAt: string;
  employeeId: number;
  employeeName: string;
  actionType: string;
  targetTable: string;
  targetRecordId?: number;
  details?: string;
}

export interface RefundLogResponse {
  id: number;
  createdAt: string;
  orderId: number;
  receiptNumber: string;
  productId: number;
  productName: string;
  employeeId: number;
  employeeName: string;
  approvedById?: number;
  approvedByName: string;
  quantity: number;
  refundAmount: number;
  reason?: string;
}

export interface POSShiftLogResponse {
  id: number;
  branchId: number;
  branchName: string;
  employeeId: number;
  employeeName: string;
  startingCash: number;
  cashInAmount: number;
  cashOutAmount: number;
  expectedCash: number;
  actualCash: number;
  difference: number;
  status: string;
  startTime: string;
  endTime?: string;
  remarks?: string;
}

export interface LogQueryRequest {
  from?: string;
  to?: string;
  employeeId?: number;
  page?: number;
  pageSize?: number;
  targetTable?: string;
  productId?: number;
  action?: string;
  searchKeyword?: string;
  status?: string;
}

export interface PagedLogResponse<T> {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  items: T[];
}
