import api from './api';
import type {
  DashboardSummaryDto,
  SalesChartDto,
  TopPerformerDto,
  InventoryAlertDto,
  RecentTransactionDto,
  LotPerformanceDto,
  TopCategoryDto,
  SalesAnalyticsParams,
  TopStaffDto,
  BranchPerformanceDto,
  ActiveShiftPerformanceDto,
} from '../types/dashboard';

export type {
  DashboardSummaryDto,
  SalesChartDto,
  TopPerformerDto,
  InventoryAlertDto,
  RecentTransactionDto,
  LotPerformanceDto,
  TopCategoryDto,
  SalesAnalyticsParams,
  TopStaffDto,
  BranchPerformanceDto,
  ActiveShiftPerformanceDto,
};


// Standard API Response wrapper from Backend
export interface DashboardApiResponse<T> {
  result?: {
    isSuccess?: boolean;
    status?: string;
    message?: string;
    code?: string;
    value?: string;
  };
  data: T;
}

const DASHBOARD_API = '/Dashboard';
const POS_API = '/POS';

export const dashboardService = {
  // 1. Key Metrics Summary
  getSummary: async (branchId?: number): Promise<DashboardApiResponse<DashboardSummaryDto>> => {
    const params = branchId ? { branchId } : {};
    const response = await api.get<DashboardApiResponse<DashboardSummaryDto>>(
      `${DASHBOARD_API}/Summary`,
      { params }
    );
    return response.data;
  },

  // 2. Sales Analytics Chart (Daily / Monthly with interval toggle)
  getSalesAnalytics: async (params: SalesAnalyticsParams): Promise<DashboardApiResponse<SalesChartDto[]>> => {
    const { interval, days, branchId } = params;
    const queryParams: Record<string, any> = { interval, days };
    if (branchId) queryParams.branchId = branchId;
    const response = await api.get<DashboardApiResponse<SalesChartDto[]>>(
      `${DASHBOARD_API}/SalesAnalytics`,
      { params: queryParams }
    );
    return response.data;
  },

  // 3. Top Performers (สินค้าขายดี)
  getTopPerformers: async (top = 5, branchId?: number): Promise<DashboardApiResponse<TopPerformerDto[]>> => {
    const params: Record<string, any> = { top };
    if (branchId) params.branchId = branchId;
    const response = await api.get<DashboardApiResponse<TopPerformerDto[]>>(
      `${DASHBOARD_API}/TopPerformers`,
      { params }
    );
    return response.data;
  },

  // 4. Inventory Alerts (Low Stock + Deadstock)
  getInventoryAlerts: async (
    lowStockThreshold = 10,
    deadstockDays = 30,
    top?: number
  ): Promise<DashboardApiResponse<InventoryAlertDto[]>> => {
    const params: Record<string, any> = { lowStockThreshold, deadstockDays };
    if (top !== undefined && top > 0) {
      params.top = top;
    }
    const response = await api.get<DashboardApiResponse<InventoryAlertDto[]>>(
      `${DASHBOARD_API}/InventoryAlerts`,
      { params }
    );
    return response.data;
  },

  // 5. Recent Transactions (ใช้ใน Pending Slip Widget ส่วน count)
  getRecentTransactions: async (limit = 10, branchId?: number): Promise<DashboardApiResponse<RecentTransactionDto[]>> => {
    const params: Record<string, any> = { limit };
    if (branchId) params.branchId = branchId;
    const response = await api.get<DashboardApiResponse<RecentTransactionDto[]>>(
      `${DASHBOARD_API}/RecentTransactions`,
      { params }
    );
    return response.data;
  },

  // 6. Lot Performance (Yield Tracking — Backend ซ่อน TotalCost/Profit ถ้าเป็น Manager)
  getLotPerformance: async (limit = 5): Promise<DashboardApiResponse<LotPerformanceDto[]>> => {
    const response = await api.get<DashboardApiResponse<LotPerformanceDto[]>>(
      `${DASHBOARD_API}/LotPerformance`,
      { params: { limit } }
    );
    return response.data;
  },

  // 7. Top Categories (หมวดหมู่ทำเงิน)
  getTopCategories: async (top = 5, branchId?: number): Promise<DashboardApiResponse<TopCategoryDto[]>> => {
    const params: Record<string, any> = { top };
    if (branchId) params.branchId = branchId;
    const response = await api.get<DashboardApiResponse<TopCategoryDto[]>>(
      `${DASHBOARD_API}/TopCategories`,
      { params }
    );
    return response.data;
  },

  // 8. Upload Slip Later (ย้อนหลัง) — PATCH /api/POS/uploadSlipLater
  uploadSlipLater: async (orderId: number, slipImage: File): Promise<DashboardApiResponse<any>> => {
    const formData = new FormData();
    formData.append('orderId', String(orderId));
    formData.append('slipImage', slipImage);
    const response = await api.patch<DashboardApiResponse<any>>(
      `${POS_API}/uploadSlipLater`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  // 9. Top Staff Leaderboard (GET /api/Dashboard/topstaff)
  getTopStaff: async (interval = 'monthly', top = 5, branchId?: number): Promise<DashboardApiResponse<TopStaffDto[]>> => {
    const params: Record<string, any> = { interval, top };
    if (branchId) params.branchId = branchId;
    const response = await api.get<DashboardApiResponse<TopStaffDto[]>>(
      `${DASHBOARD_API}/topstaff`,
      { params }
    );
    return response.data;
  },

  // 10. Branch Performance Cards (GET /api/Dashboard/BranchPerformance)
  getBranchPerformance: async (): Promise<DashboardApiResponse<BranchPerformanceDto[]>> => {
    const response = await api.get<DashboardApiResponse<BranchPerformanceDto[]>>(
      `${DASHBOARD_API}/BranchPerformance`
    );
    return response.data;
  },

  // 11. Active Shifts Tracking (GET /api/Dashboard/ActiveShifts)
  getActiveShifts: async (branchId?: number): Promise<DashboardApiResponse<ActiveShiftPerformanceDto[]>> => {
    const params = branchId ? { branchId } : {};
    const response = await api.get<DashboardApiResponse<ActiveShiftPerformanceDto[]>>(
      `${DASHBOARD_API}/ActiveShifts`,
      { params }
    );
    return response.data;
  },
};

