// Dashboard DTOs — mapped from Backend DashboardDTOs.cs
// ใช้ camelCase เพราะ ASP.NET Core serialize JSON เป็น camelCase

export interface DashboardSummaryDto {
  todaySales: number;
  todayTotalOrders: number;
  pendingSlipsCount: number;
  lowStockItemsCount: number;
}

export interface SalesChartDto {
  date: string;         // "2026-07-08" (daily) หรือ "2026-07" (monthly)
  cashSales: number;
  transferSales: number;
  totalSales: number;
}

export interface TopPerformerDto {
  productId: number;
  productName: string;
  sku: string;
  totalQuantitySold: number;
  totalRevenue: number;
}

export interface InventoryAlertDto {
  productId: number;
  productName: string;
  sku: string;
  categoryName: string;
  quantityInStock: number;
  sellingPrice: number;
  alertType: 'LOW_STOCK' | 'DEADSTOCK';
  daysInStock: number;
}

export interface RecentTransactionDto {
  orderId: number;
  receiptNumber: string;
  createdAt: string;
  netAmount: number;
  paymentMethod: string;
  employeeName: string;
}

export interface LotPerformanceDto {
  lotId: number;
  lotName: string;
  totalReceived: number;
  totalProcessed: number;
  totalSold: number;
  totalRevenue: number;
  totalCost: number | null;   // null ถ้า Backend ซ่อนให้ (Manager)
  profit: number | null;
}

export interface TopCategoryDto {
  categoryId: number;
  categoryName: string;
  totalQuantitySold: number;
  totalRevenue: number;
}

// Params for Sales Analytics toggle
export interface SalesAnalyticsParams {
  interval: 'daily' | 'monthly';
  days: number;
  branchId?: number;
}

export interface TopStaffDto {
  employeeId: number;
  employeeName: string;
  totalRevenue: number;
  totalOrders: number;
}

export interface BranchPerformanceDto {
  branchId: number;
  branchName: string;
  todaySales: number;
  todayOrders: number;
  cashSales: number;
  transferSales: number;
  status?: string;
}

export interface ActiveShiftPerformanceDto {
  shiftId: number;
  shiftNumber: string;
  branchId: number;
  branchName: string;
  employeeName: string;
  openedAt: string;
  startingCash: number;
  currentShiftSales: number;
  expectedDrawerCash: number;
  status: string;
}

