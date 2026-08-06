import { useState, useEffect, useCallback } from 'react';
import { useAppSelector } from '../store/hooks';

import {

  Box,
  Typography,
  Paper,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,

  Alert,
  Tooltip,
  IconButton,
  Skeleton,
  LinearProgress,
  ToggleButtonGroup,
  ToggleButton,
  Snackbar,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

// Icons
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import RefreshIcon from '@mui/icons-material/Refresh';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CategoryIcon from '@mui/icons-material/Category';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import AllInboxIcon from '@mui/icons-material/AllInbox';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StorefrontIcon from '@mui/icons-material/Storefront';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';



import { CustomButton } from '../components';
import { OrderDetailModal } from '../modals/OrderDetailModal';
import { salesHistoryService } from '../services/salesHistoryService';

import { dashboardService } from '../services/dashboardService';
import type {
  DashboardSummaryDto,
  SalesChartDto,
  TopPerformerDto,
  LotPerformanceDto,
  TopCategoryDto,
  TopStaffDto,
  RecentTransactionDto,
  InventoryAlertDto,
  BranchPerformanceDto,
  ActiveShiftPerformanceDto,
} from '../types/dashboard';
import type { OrderSummaryDto } from '../types/salesHistory';



// ─── Types ────────────────────────────────────────────────────────────────────
type ChartRange = '7d' | '14d' | '30d' | 'monthly';

const CHART_OPTIONS: { value: ChartRange; label: string; interval: 'daily' | 'monthly'; days: number }[] = [
  { value: '7d', label: 'Last 7 days', interval: 'daily', days: 7 },
  { value: '14d', label: 'Last 14 days', interval: 'daily', days: 14 },
  { value: '30d', label: 'Last 30 days', interval: 'daily', days: 30 },
  { value: 'monthly', label: 'Monthly', interval: 'monthly', days: 365 },
];

// ─── Helper Components ────────────────────────────────────────────────────────
const SectionSkeleton = ({ rows = 4, height = 40 }: { rows?: number; height?: number }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} variant="rectangular" height={height} sx={{ borderRadius: 1 }} />
    ))}
  </Box>
);

const MetricCard = ({
  title, value, subtitle, icon, accent, alert, loading,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent: string;        // hex color
  alert?: boolean;
  loading?: boolean;
}) => (
  <Paper
    elevation={0}
    sx={{
      p: { xs: 2, sm: 2.25 },
      borderRadius: 3,
      border: '1px solid',
      borderColor: alert ? `${accent}55` : 'divider',
      background: alert
        ? `linear-gradient(135deg, ${accent}12 0%, ${accent}06 100%)`
        : 'background.paper',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.2s',
      '&:hover': { boxShadow: `0 4px 20px ${accent}22`, transform: 'translateY(-1px)' },
    }}
  >
    {alert && (
      <Box
        sx={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 3,
          background: `linear-gradient(90deg, ${accent}, ${accent}88)`,
          animation: 'pulse 2s infinite',
          '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.5 } },
        }}
      />
    )}
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {title}
        </Typography>
        {loading ? (
          <Skeleton width={100} height={32} sx={{ mt: 0.5 }} />
        ) : (
          <Typography sx={{ fontWeight: 900, color: alert ? accent : 'text.primary', letterSpacing: -0.5, mt: 0.5, fontSize: { xs: '1.2rem', sm: '1.25rem', xl: '1.4rem' }, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {value}
          </Typography>
        )}
        {subtitle && (
          <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Box sx={{ p: 1, borderRadius: 2, bgcolor: `${accent}18`, color: accent, display: 'flex', flexShrink: 0 }}>
        {icon}
      </Box>
    </Box>
  </Paper>
);

const SectionHeader = ({
  icon,
  title,
  subtitle,
  limit,
  onLimitChange,
  actionBeforeLimit,
  actionAfterLimit,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  limit?: number;
  onLimitChange?: (val: number) => void;
  actionBeforeLimit?: React.ReactNode;
  actionAfterLimit?: React.ReactNode;
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 2, flexWrap: 'wrap', width: '100%' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ color: '#114232', display: 'flex' }}>{icon}</Box>
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
          {title}
        </Typography>
        {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
      </Box>
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', ml: 'auto' }}>
      {actionBeforeLimit}
      {limit !== undefined && onLimitChange && (
        <Box sx={{ display: 'flex', gap: 0.5, bgcolor: '#f1f5f9', p: 0.4, borderRadius: 2, border: '1px solid #e2e8f0' }}>
          {[5, 10, 20].map((num) => (
            <Box
              key={num}
              component="button"
              type="button"
              onClick={() => onLimitChange(num)}
              sx={{
                border: 'none',
                cursor: 'pointer',
                px: 1.3,
                py: 0.4,
                borderRadius: 1.5,
                fontSize: '0.72rem',
                fontWeight: 800,
                bgcolor: limit === num ? '#114232' : 'transparent',
                color: limit === num ? '#fff' : 'text.secondary',
                transition: 'all 0.15s',
                boxShadow: limit === num ? '0 1px 3px rgba(17,66,50,0.25)' : 'none',
                '&:hover': {
                  color: limit === num ? '#fff' : 'text.primary',
                },
              }}
            >
              {num}
            </Box>
          ))}
        </Box>
      )}
      {actionAfterLimit}
    </Box>
  </Box>
);

// ─── Main Component ───────────────────────────────────────────────────────────
export const Dashboard = () => {
  const { user } = useAppSelector((state) => state.auth);

  const canManageAll = user?.role === 'Owner' || user?.role === 'Manager';
  const isOwner = user?.role === 'Owner';

  // ── State ──
  const [summary, setSummary] = useState<DashboardSummaryDto | null>(null);
  const [chartData, setChartData] = useState<SalesChartDto[]>([]);
  const [topPerformers, setTopPerformers] = useState<TopPerformerDto[]>([]);
  const [lotData, setLotData] = useState<LotPerformanceDto[]>([]);
  const [topCategories, setTopCategories] = useState<TopCategoryDto[]>([]);
  const [pendingSlips, setPendingSlips] = useState<OrderSummaryDto[]>([]);
  const [topStaff, setTopStaff] = useState<TopStaffDto[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<RecentTransactionDto[]>([]);
  const [inventoryAlerts, setInventoryAlerts] = useState<InventoryAlertDto[]>([]);
  const [refundCountToday, setRefundCountToday] = useState<number>(0);
  const [refundCountMonth, setRefundCountMonth] = useState<number>(0);
  const [branchPerformance, setBranchPerformance] = useState<BranchPerformanceDto[]>([]);
  const [activeShifts, setActiveShifts] = useState<ActiveShiftPerformanceDto[]>([]);

  // Loading states (per section)
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingChart, setLoadingChart] = useState(true);
  const [loadingPerformers, setLoadingPerformers] = useState(true);
  const [loadingLots, setLoadingLots] = useState(true);

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingSlips, setLoadingSlips] = useState(true);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [loadingRefunds, setLoadingRefunds] = useState(true);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [loadingBranch, setLoadingBranch] = useState(true);
  const [loadingShifts, setLoadingShifts] = useState(true);

  // Chart toggle
  const [chartRange, setChartRange] = useState<ChartRange>('7d');
  const [staffInterval, setStaffInterval] = useState<'monthly' | 'daily'>('monthly');

  // Section limit toggles [5, 10, 20]
  const [performersLimit, setPerformersLimit] = useState<number>(5);
  const [categoriesLimit, setCategoriesLimit] = useState<number>(5);
  const [staffLimit, setStaffLimit] = useState<number>(5);
  const [recentLimit, setRecentLimit] = useState<number>(5);
  const [lotsLimit, setLotsLimit] = useState<number>(5);
  const [alertsLimit, setAlertsLimit] = useState<number>(5);


  // Modal
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  // ── Fetch Functions ──
  const fetchSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const res = await dashboardService.getSummary();
      if (res.data) setSummary(res.data);
    } catch (e: any) {
      console.error('Summary error:', e);
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  const fetchChart = useCallback(async (range: ChartRange) => {
    setLoadingChart(true);
    const opt = CHART_OPTIONS.find((o) => o.value === range)!;
    try {
      const res = await dashboardService.getSalesAnalytics({ interval: opt.interval, days: opt.days });
      if (res.data) setChartData(res.data);
    } catch (e: any) {
      console.error('Chart error:', e);
    } finally {
      setLoadingChart(false);
    }
  }, []);

  const fetchPerformers = useCallback(async (topVal?: number) => {
    setLoadingPerformers(true);
    try {
      const res = await dashboardService.getTopPerformers(topVal ?? performersLimit);
      if (res.data) setTopPerformers(res.data);
    } catch (e: any) {
      console.error('Performers error:', e);
    } finally {
      setLoadingPerformers(false);
    }
  }, [performersLimit]);

  const fetchLots = useCallback(async (limitVal?: number) => {
    setLoadingLots(true);
    try {
      const res = await dashboardService.getLotPerformance(limitVal ?? lotsLimit);
      if (res.data) setLotData(res.data);
    } catch (e: any) {
      console.error('Lots error:', e);
    } finally {
      setLoadingLots(false);
    }
  }, [lotsLimit]);

  const fetchCategories = useCallback(async (topVal?: number) => {
    setLoadingCategories(true);
    try {
      const res = await dashboardService.getTopCategories(topVal ?? categoriesLimit);
      if (res.data) setTopCategories(res.data);
    } catch (e: any) {
      console.error('Categories error:', e);
    } finally {
      setLoadingCategories(false);
    }
  }, [categoriesLimit]);

  const fetchPendingSlips = useCallback(async () => {
    setLoadingSlips(true);
    try {
      const query = {
        paymentMethod: 'TRANSFER',
        status: 'COMPLETED',
        page: 1,
        pageSize: 50,
        ...(canManageAll ? {} : { employeeId: user?.id }),
      };
      const res = await salesHistoryService.getSalesHistory(query);
      if (res.data?.items) {
        const pending = res.data.items.filter((o) => !o.paymentSlipUrl);
        setPendingSlips(pending);
      }
    } catch (e: any) {
      console.error('Pending slips error:', e);
    } finally {
      setLoadingSlips(false);
    }
  }, [canManageAll, user?.id]);

  const fetchRefundStats = useCallback(async () => {
    setLoadingRefunds(true);
    try {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const firstDayOfMonthStr = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

      const [resToday, resMonth] = await Promise.all([
        salesHistoryService.getSalesHistory({ startDate: todayStr, endDate: todayStr, status: 'REFUNDED', page: 1, pageSize: 1, ...(canManageAll ? {} : { employeeId: user?.id }) }),
        salesHistoryService.getSalesHistory({ startDate: firstDayOfMonthStr, endDate: todayStr, status: 'REFUNDED', page: 1, pageSize: 1, ...(canManageAll ? {} : { employeeId: user?.id }) }),
      ]);

      setRefundCountToday(resToday.data?.totalItems || 0);
      setRefundCountMonth(resMonth.data?.totalItems || 0);
    } catch (e: any) {
      console.error('Refund stats error:', e);
    } finally {
      setLoadingRefunds(false);
    }
  }, [canManageAll, user?.id]);

  const fetchTopStaff = useCallback(async (interval: 'monthly' | 'daily', topVal?: number) => {
    setLoadingStaff(true);
    try {
      const res = await dashboardService.getTopStaff(interval, topVal ?? staffLimit);
      if (res.data) setTopStaff(res.data);
    } catch (e: any) {
      console.error('Top staff error:', e);
    } finally {
      setLoadingStaff(false);
    }
  }, [staffLimit]);

  const fetchRecentTransactions = useCallback(async (limitVal?: number) => {
    setLoadingRecent(true);
    try {
      const res = await dashboardService.getRecentTransactions(limitVal ?? recentLimit);
      if (res.data) setRecentTransactions(res.data);
    } catch (e: any) {
      console.error('Recent transactions error:', e);
    } finally {
      setLoadingRecent(false);
    }
  }, [recentLimit]);

  const fetchInventoryAlerts = useCallback(async (topVal?: number) => {
    setLoadingAlerts(true);
    try {
      const res = await dashboardService.getInventoryAlerts(10, 30, topVal ?? alertsLimit);
      if (res.data) setInventoryAlerts(res.data);
    } catch (e: any) {
      console.error('Inventory alerts error:', e);
    } finally {
      setLoadingAlerts(false);
    }
  }, [alertsLimit]);

  const fetchBranchPerformance = useCallback(async () => {
    setLoadingBranch(true);
    try {
      const res = await dashboardService.getBranchPerformance();
      if (res.data) setBranchPerformance(Array.isArray(res.data) ? res.data : []);
    } catch (e: any) {
      console.error('Branch performance error:', e);
    } finally {
      setLoadingBranch(false);
    }
  }, []);

  const fetchActiveShifts = useCallback(async () => {
    setLoadingShifts(true);
    try {
      const res = await dashboardService.getActiveShifts();
      if (res.data) setActiveShifts(Array.isArray(res.data) ? res.data : []);
    } catch (e: any) {
      console.error('Active shifts error:', e);
    } finally {
      setLoadingShifts(false);
    }
  }, []);

  const refreshAll = useCallback(() => {
    fetchSummary();
    fetchPendingSlips();
    fetchRefundStats();
    fetchInventoryAlerts();
    if (canManageAll) {
      fetchPerformers();
      fetchLots();
      fetchCategories();
      fetchRecentTransactions();
      fetchBranchPerformance();
      fetchActiveShifts();
    }
  }, [fetchSummary, fetchPendingSlips, fetchRefundStats, fetchInventoryAlerts, fetchPerformers, fetchLots, fetchCategories, fetchRecentTransactions, fetchBranchPerformance, fetchActiveShifts, canManageAll]);


  // ── Effects ──
  useEffect(() => { refreshAll(); }, [refreshAll]);
  useEffect(() => { if (canManageAll) fetchChart(chartRange); }, [chartRange, fetchChart, canManageAll]);
  useEffect(() => { if (canManageAll) fetchTopStaff(staffInterval); }, [staffInterval, fetchTopStaff, canManageAll]);


  // ── Handlers ──
  const handleOpenDetail = (orderId: number) => {
    setSelectedOrderId(orderId);
    setDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
    setSelectedOrderId(null);
    fetchSummary();
    fetchPendingSlips();
    fetchRecentTransactions();
  };

  const handleChartRange = (_: React.MouseEvent<HTMLElement>, val: ChartRange | null) => {
    if (val) setChartRange(val);
  };


  // ── Derived ──
  const maxCategoryRevenue = Math.max(...topCategories.map((c) => c.totalRevenue), 1);

  // ── Render ──
  return (
    <Box className="w-full max-w-7xl mx-auto pb-12">
      <Box className="w-full">

        {/* ══════ MODERN PAGE HEADER ══════ */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" className="font-bold text-slate-800 flex items-center gap-2">
              Dashboard Overview
            </Typography>
            <Typography variant="body1" color="text.secondary" className="mt-1">
              Welcome back, <strong style={{ color: '#114232' }}>{user?.name || user?.username || 'User'}</strong> · {user?.role}
            </Typography>
          </Box>
          <Tooltip title="Refresh Data">
            <IconButton
              onClick={refreshAll}
              sx={{ border: '1px solid #e2e8f0', bgcolor: '#fff', '&:hover': { bgcolor: '#f8fafc' } }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>


        {/* ══════ ROW 1: KEY METRICS ══════ */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', xl: 'repeat(5, 1fr)' }, gap: { xs: 1.5, sm: 2 }, mb: 3 }}>

          <MetricCard
            title="Today's Sales"
            value={summary ? `฿${summary.todaySales.toLocaleString('th-TH', { minimumFractionDigits: 2 })}` : '฿0.00'}
            subtitle="Total completed orders"
            icon={<AttachMoneyIcon />}
            accent="#10b981"
            loading={loadingSummary}
          />
          <MetricCard
            title="Today's Orders"
            value={summary ? `${summary.todayTotalOrders} orders` : '0 orders'}
            subtitle="Completed bills today"
            icon={<ReceiptLongIcon />}
            accent="#114232"
            loading={loadingSummary}
          />
          <MetricCard
            title="Refunded Orders"
            value={`${refundCountToday} today`}
            subtitle={`${refundCountMonth} orders this month`}
            icon={<AssignmentReturnIcon />}
            accent="#e11d48"
            alert={refundCountToday > 0}
            loading={loadingRefunds}
          />
          <MetricCard
            title="Pending Slip Upload"
            value={`${Math.max(summary?.pendingSlipsCount || 0, pendingSlips.length)} orders`}
            subtitle="Transfer orders without slip"
            icon={<WarningAmberIcon />}
            accent="#f59e0b"
            alert={Math.max(summary?.pendingSlipsCount || 0, pendingSlips.length) > 0}
            loading={loadingSummary}
          />

          <MetricCard
            title="Low Stock Items"
            value={summary ? `${summary.lowStockItemsCount} items` : '0 items'}
            subtitle="Below 10 units (Bulk only)"
            icon={<Inventory2Icon />}
            accent="#ef4444"
            alert={(summary?.lowStockItemsCount ?? 0) > 0}
            loading={loadingSummary}
          />
        </Box>

        {/* ══════ ROW 1.5: PENDING SLIP WIDGET ══════ */}
        <Paper elevation={0} sx={{ mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          {/* Header */}
          <Box sx={{
            px: { xs: 2.5, sm: 3 }, py: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: pendingSlips.length > 0
              ? 'linear-gradient(135deg, #92400e 0%, #d97706 100%)'
              : 'linear-gradient(135deg, #064e3b 0%, #10b981 100%)',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {pendingSlips.length > 0 ? (
                <WarningAmberIcon sx={{ color: '#fff', animation: 'bounce 1s infinite', '@keyframes bounce': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } } }} />
              ) : (
                <CheckCircleIcon sx={{ color: '#fff' }} />
              )}
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#fff' }}>
                {pendingSlips.length > 0
                  ? ` ${pendingSlips.length} transfer order(s) — slip upload required`
                  : ' All clear — every transfer order has a slip attached'}
              </Typography>
            </Box>
            {pendingSlips.length > 0 && (
              <Chip label="Action Required" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.9)', color: '#92400e', fontWeight: 800 }} />
            )}
          </Box>

          {/* Table */}
          {loadingSlips ? (
            <Box sx={{ p: 3 }}><SectionSkeleton rows={3} height={44} /></Box>
          ) : pendingSlips.length > 0 ? (
            <TableContainer>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#fffbeb' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Receipt #</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Date & Time</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', display: { xs: 'none', sm: 'table-cell' } }}>Cashier</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Amount</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingSlips.slice(0, 10).map((order) => (
                    <TableRow key={order.orderId} hover sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace', color: '#114232', fontSize: '0.8rem' }}>
                        {order.receiptNumber}
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                        {new Date(order.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, fontSize: '0.8rem' }}>{order.employeeName || 'N/A'}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        ฿{order.netAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="center">
                        <CustomButton
                          variant="contained"
                          size="small"
                          startIcon={<CloudUploadIcon />}
                          onClick={() => handleOpenDetail(order.orderId)}
                          sx={{ bgcolor: '#f59e0b', '&:hover': { bgcolor: '#d97706' }, color: '#fff', fontWeight: 700, borderRadius: 2, fontSize: '0.75rem', px: 1.5, boxShadow: 'none' }}
                        >
                          Upload Slip
                        </CustomButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: '#d1fae5', width: 48, height: 48 }}>
                <CheckCircleIcon sx={{ color: '#059669', fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#064e3b' }}>All transfer orders are complete</Typography>
                <Typography variant="caption" color="text.secondary">Every transfer payment has a slip attached to the system.</Typography>
              </Box>
            </Box>
          )}
        </Paper>

        {/* ══════ ROW 1.6: INVENTORY ALERTS (LOW STOCK & DEADSTOCK) ══════ */}
        <Paper elevation={0} sx={{ mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Box sx={{ px: { xs: 2.5, sm: 3 }, pt: 3, pb: 1 }}>
            <SectionHeader
              icon={<Inventory2Icon />}
              title="Inventory Alerts (Low Stock & Deadstock)"
              subtitle="Items running low (≤10 units) or inactive for over 30 days"
              limit={alertsLimit}
              onLimitChange={(num) => setAlertsLimit(num)}
            />
          </Box>

          {loadingAlerts ? (
            <Box sx={{ p: 3 }}><SectionSkeleton rows={4} height={44} /></Box>
          ) : inventoryAlerts.length > 0 ? (
            <TableContainer>
              <Table size="medium">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary', bgcolor: '#f8fafc' } }}>
                    <TableCell>Product / SKU</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell align="center">Alert Type</TableCell>
                    <TableCell align="center">In Stock</TableCell>
                    <TableCell align="center">Days In Stock</TableCell>
                    <TableCell align="right">Selling Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventoryAlerts.map((alert) => (
                    <TableRow
                      key={`${alert.productId}-${alert.alertType}`}
                      hover
                      sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.2s' }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" sx={{ fontWeight: 800, color: '#114232' }}>
                            {alert.productName}
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary', fontWeight: 600 }}>
                            SKU: {alert.sku}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip label={alert.categoryName} size="small" sx={{ fontSize: '0.7rem', fontWeight: 700, bgcolor: '#f1f5f9', color: '#475569' }} />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={alert.alertType === 'LOW_STOCK' ? 'LOW STOCK' : 'DEADSTOCK'}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.7rem',
                            bgcolor: alert.alertType === 'LOW_STOCK' ? '#fef2f2' : '#fffbeb',
                            color: alert.alertType === 'LOW_STOCK' ? '#dc2626' : '#d97706',
                            border: '1px solid',
                            borderColor: alert.alertType === 'LOW_STOCK' ? '#fca5a5' : '#fde68a',
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            color: alert.quantityInStock <= 10 ? '#dc2626' : 'text.primary',
                          }}
                        >
                          {alert.quantityInStock.toLocaleString()} units
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                          {alert.daysInStock} days
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 800 }}>
                          ฿{alert.sellingPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: '#d1fae5', width: 48, height: 48 }}>
                <CheckCircleIcon sx={{ color: '#059669', fontSize: 28 }} />
              </Avatar>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#064e3b' }}>Inventory levels are healthy</Typography>
                <Typography variant="caption" color="text.secondary">No low stock items below threshold or deadstock items detected.</Typography>
              </Box>
            </Box>
          )}
        </Paper>

        {/* ══════ ROW 2: SALES ANALYTICS CHART (Owner Only) ══════ */}
        {isOwner && (
          <Paper elevation={0} sx={{ mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Box sx={{ px: { xs: 2.5, sm: 3 }, pt: 3, pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <SectionHeader icon={<TrendingUpIcon />} title="Sales Analytics" subtitle="Cash vs Transfer comparison" />
            <ToggleButtonGroup
              value={chartRange}
              exclusive
              onChange={handleChartRange}
              size="small"
              sx={{
                '& .MuiToggleButton-root': { px: { xs: 1, sm: 2 }, py: 0.5, fontSize: { xs: '0.7rem', sm: '0.8rem' }, fontWeight: 700, textTransform: 'none', borderColor: 'divider', color: 'text.secondary' },
                '& .Mui-selected': { bgcolor: '#114232 !important', color: '#fff !important', borderColor: '#114232 !important' },
              }}
            >
              {CHART_OPTIONS.map((opt) => (
                <ToggleButton key={opt.value} value={opt.value}>{opt.label}</ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
          <Box sx={{ px: { xs: 1, sm: 2 }, pb: 3 }}>
            {loadingChart ? (
              <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
            ) : chartData.length === 0 ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'text.disabled' }}>
                <Typography variant="body2">No data available for this period</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickFormatter={(v) => {
                      if (chartRange === 'monthly') return v.slice(5); // "07"
                      return v.slice(5).replace('-', '/');              // "07/08"
                    }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v) => `฿${(v / 1000).toFixed(0)}k`} />
                  <RechartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const cash = Number(data.cashSales || 0);
                        const transfer = Number(data.transferSales || 0);
                        const total = Number(data.totalSales ?? (cash + transfer));
                        return (
                          <Box sx={{ bgcolor: 'white', p: 1.5, borderRadius: 2.5, border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', minWidth: 165 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 1 }}>
                              {label}
                            </Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.5 }}>
                              <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 600, fontSize: '0.8rem' }}>
                                💵 Cash
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.8rem' }}>
                                ฿{cash.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.75 }}>
                              <Typography variant="body2" sx={{ color: '#6366f1', fontWeight: 600, fontSize: '0.8rem' }}>
                                📱 Transfer
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.8rem' }}>
                                ฿{transfer.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                              </Typography>
                            </Box>
                            <Box sx={{ borderTop: '1px dashed #e2e8f0', pt: 0.75, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                              <Typography variant="body2" sx={{ color: '#114232', fontWeight: 800, fontSize: '0.82rem' }}>
                                Total
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#114232', fontSize: '0.82rem' }}>
                                ฿{total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="cashSales" name="💵 Cash" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="transferSales" name="📱 Transfer" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>

              </ResponsiveContainer>
            )}
          </Box>
        </Paper>
        )}

        {/* ══════ ROW 2.5: TODAY'S BRANCH SALES + LIVE SHIFTS (Owner/Manager Only) ══════ */}
        {canManageAll && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, mb: 3 }}>

            {/* ── Today's Branch Sales ── */}
            <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Box sx={{ px: { xs: 2.5, sm: 3 }, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <SectionHeader icon={<StorefrontIcon />} title="Today's Branch Sales" subtitle="Real-time sales by branch" />
                <IconButton size="small" onClick={fetchBranchPerformance} title="Refresh">
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Box>
              {loadingBranch ? (
                <Box sx={{ px: 3, pb: 3 }}><SectionSkeleton rows={3} height={52} /></Box>
              ) : branchPerformance.length === 0 ? (
                <Box sx={{ px: 3, pb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: '#f0fdf4', width: 40, height: 40 }}>
                    <StorefrontIcon sx={{ color: '#16a34a', fontSize: 22 }} />
                  </Avatar>
                  <Typography variant="body2" color="text.secondary">No branch data available</Typography>
                </Box>
              ) : (
                <Box sx={{ px: { xs: 2, sm: 2.5 }, pb: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {branchPerformance.map((branch) => (
                    <Box
                      key={branch.branchId}
                      sx={{
                        p: 1.75,
                        borderRadius: 2.5,
                        bgcolor: '#f8fafc',
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: '#f1f5f9', borderColor: '#114232' },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: '#dcfce7', width: 32, height: 32 }}>
                            <StorefrontIcon sx={{ color: '#16a34a', fontSize: 16 }} />
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                              {branch.branchName}
                            </Typography>
                            <Typography variant="caption" color="text.disabled">
                              {branch.todayOrders} orders today
                            </Typography>
                          </Box>
                        </Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#114232' }}>
                          ฿{(branch.todaySales || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip
                          label={`💵 ฿${(branch.cashSales || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })}`}
                          size="small"
                          sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: '#f0fdf4', color: '#16a34a', height: 22 }}
                        />
                        <Chip
                          label={`📱 ฿${(branch.transferSales || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })}`}
                          size="small"
                          sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: '#eff6ff', color: '#2563eb', height: 22 }}
                        />
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Paper>

            {/* ── Live Shifts ── */}
            <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Box sx={{ px: { xs: 2.5, sm: 3 }, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <SectionHeader icon={<PointOfSaleIcon />} title="Live Shifts" subtitle="Currently open POS sessions" />
                <IconButton size="small" onClick={fetchActiveShifts} title="Refresh">
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Box>
              {loadingShifts ? (
                <Box sx={{ px: 3, pb: 3 }}><SectionSkeleton rows={3} height={52} /></Box>
              ) : activeShifts.length === 0 ? (
                <Box sx={{ px: 3, pb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: '#fef9c3', width: 40, height: 40 }}>
                    <PointOfSaleIcon sx={{ color: '#ca8a04', fontSize: 22 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>No active shifts</Typography>
                    <Typography variant="caption" color="text.secondary">All POS sessions are currently closed</Typography>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ px: { xs: 2, sm: 2.5 }, pb: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {activeShifts.map((shift) => (
                    <Box
                      key={shift.shiftId}
                      sx={{
                        p: 1.75,
                        borderRadius: 2.5,
                        bgcolor: '#fffbeb',
                        border: '1px solid',
                        borderColor: '#fef08a',
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: '#fef9c3', borderColor: '#ca8a04' },
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: '#fde68a', width: 32, height: 32 }}>
                            <PersonIcon sx={{ color: '#92400e', fontSize: 16 }} />
                          </Avatar>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <FiberManualRecordIcon sx={{ fontSize: 8, color: '#22c55e', animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                                {shift.employeeName}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.disabled">
                              {shift.branchName} · #{shift.shiftNumber}
                            </Typography>
                          </Box>
                        </Box>
                        <Chip
                          label="OPEN"
                          size="small"
                          sx={{ fontWeight: 800, fontSize: '0.65rem', bgcolor: '#dcfce7', color: '#15803d', height: 20 }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Tooltip title="Sales in this shift">
                          <Chip
                            label={`💰 ฿${(shift.currentShiftSales || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })}`}
                            size="small"
                            sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: '#f0fdf4', color: '#16a34a', height: 22 }}
                          />
                        </Tooltip>
                        <Tooltip title="Expected cash in drawer (Starting Cash + Cash Sales)">
                          <Chip
                            label={`🗄️ ฿${(shift.expectedDrawerCash || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })}`}
                            size="small"
                            sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: '#eff6ff', color: '#2563eb', height: 22 }}
                          />
                        </Tooltip>
                        <Tooltip title="Shift opened at">
                          <Chip
                            icon={<AccessTimeIcon sx={{ fontSize: '12px !important' }} />}
                            label={new Date(shift.openedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                            size="small"
                            sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: '#f8fafc', color: '#64748b', height: 22 }}
                          />
                        </Tooltip>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Paper>

          </Box>
        )}

        {/* ══════ ROW 3, 4, 5: TOP PERFORMERS, LOT YIELD TRACKING, RECENT TRANSACTIONS (Owner/Manager Only) ══════ */}
        {canManageAll && (
          <>
            {/* ══════ ROW 3: TOP PERFORMERS + TOP CATEGORIES + TOP STAFF ══════ */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: '2fr 1fr 1fr' }, gap: 2, mb: 3 }}>

          {/* Top Performers */}
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
              <SectionHeader
                icon={<EmojiEventsIcon />}
                title="Top Performers"
                subtitle="Ranked by units sold"
                limit={performersLimit}
                onLimitChange={(num) => { setPerformersLimit(num); fetchPerformers(num); }}
              />
              {loadingPerformers ? (
                <SectionSkeleton rows={5} />
              ) : topPerformers.length === 0 ? (
                <Typography variant="body2" color="text.disabled" sx={{ py: 2 }}>No data available</Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ '& th': { fontWeight: 800, fontSize: '0.7rem', textTransform: 'uppercase', color: 'text.secondary', pb: 1 } }}>
                        <TableCell>#</TableCell>
                        <TableCell>Product</TableCell>
                        <TableCell align="center">Units</TableCell>
                        {isOwner && <TableCell align="right">Revenue</TableCell>}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topPerformers.map((p, i) => (
                        <TableRow key={p.productId} sx={{ '&:last-child td': { border: 0 } }}>
                          <TableCell>
                            <Box sx={{ width: 24, height: 24, borderRadius: '50%', bgcolor: i === 0 ? '#F7C566' : i === 1 ? '#e2e8f0' : i === 2 ? '#fed7aa' : '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.7rem', color: i < 3 ? '#0a2a20' : 'text.secondary' }}>
                              {i + 1}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{p.productName}</Typography>
                            <Typography variant="caption" color="text.disabled">{p.sku}</Typography>
                          </TableCell>
                          <TableCell align="center">
                            <Chip label={`${p.totalQuantitySold} units`} size="small" sx={{ fontWeight: 700, bgcolor: '#f0fdf4', color: '#15803d', fontSize: '0.7rem' }} />
                          </TableCell>
                          {isOwner && (
                            <TableCell align="right">
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                ฿{p.totalRevenue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                              </Typography>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          </Paper>

          {/* Top Categories */}
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
              <SectionHeader
                icon={<CategoryIcon />}
                title="Top Categories"
                subtitle={`Top ${categoriesLimit} by revenue`}
                limit={categoriesLimit}
                onLimitChange={(num) => { setCategoriesLimit(num); fetchCategories(num); }}
              />
              {loadingCategories ? (
                <SectionSkeleton rows={5} height={36} />
              ) : topCategories.length === 0 ? (
                <Typography variant="body2" color="text.disabled" sx={{ py: 2 }}>No data available</Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {topCategories.map((cat, i) => {
                    const pct = Math.round((cat.totalRevenue / maxCategoryRevenue) * 100);
                    return (
                      <Box key={cat.categoryId}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 18, height: 18, borderRadius: '50%', bgcolor: i === 0 ? '#F7C566' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 900, color: i === 0 ? '#0a2a20' : 'text.secondary', flexShrink: 0 }}>
                              {i + 1}
                            </Box>
                            <Typography variant="caption" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{cat.categoryName}</Typography>
                          </Box>
                          {isOwner && (
                            <Typography variant="caption" sx={{ fontWeight: 700, color: '#114232' }}>
                              ฿{cat.totalRevenue >= 1000 ? `${(cat.totalRevenue / 1000).toFixed(1)}k` : cat.totalRevenue.toFixed(0)}
                            </Typography>
                          )}
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          sx={{ height: 6, borderRadius: 3, bgcolor: '#f1f5f9', '& .MuiLinearProgress-bar': { bgcolor: i === 0 ? '#F7C566' : '#114232', borderRadius: 3 } }}
                        />
                        <Typography variant="caption" color="text.disabled">{cat.totalQuantitySold} units</Typography>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>
          </Paper>

          {/* Top Staff Leaderboard */}
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
              <SectionHeader
                icon={<PersonIcon />}
                title="Top Staff"
                subtitle="Ranked by revenue"
                limit={staffLimit}
                onLimitChange={(val) => { setStaffLimit(val); fetchTopStaff(staffInterval, val); }}
                actionBeforeLimit={
                  <ToggleButtonGroup
                    value={staffInterval}
                    exclusive
                    onChange={(_, val) => val && setStaffInterval(val)}
                    size="small"
                    sx={{
                      '& .MuiToggleButton-root': { px: 1, py: 0.3, fontSize: '0.7rem', fontWeight: 700, textTransform: 'none' },
                      '& .Mui-selected': { bgcolor: '#114232 !important', color: '#fff !important' },
                    }}
                  >
                    <ToggleButton value="daily">Daily</ToggleButton>
                    <ToggleButton value="monthly">Monthly</ToggleButton>
                  </ToggleButtonGroup>
                }
              />

              {loadingStaff ? (
                <SectionSkeleton rows={5} height={36} />
              ) : topStaff.length === 0 ? (
                <Typography variant="body2" color="text.disabled" sx={{ py: 2 }}>No staff sales data yet</Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  {topStaff.map((staff, idx) => (
                    <Box key={staff.employeeId} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.25, borderRadius: 2, bgcolor: idx === 0 ? '#fffbeb' : '#f8fafc', border: '1px solid', borderColor: idx === 0 ? '#fde68a' : '#e2e8f0' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <Avatar sx={{ width: 28, height: 28, bgcolor: idx === 0 ? '#F7C566' : idx === 1 ? '#94a3b8' : idx === 2 ? '#b45309' : '#e2e8f0', color: idx === 0 ? '#0a2a20' : '#fff', fontSize: '0.75rem', fontWeight: 900 }}>
                          {idx + 1}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                            {staff.employeeName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {staff.totalOrders} order{staff.totalOrders !== 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      </Box>
                      {isOwner && (
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#114232' }}>
                          ฿{staff.totalRevenue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </Paper>
        </Box>

        {/* ══════ ROW 4: LOT YIELD TRACKING ══════ */}
        <Paper elevation={0} sx={{ mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
            <Box sx={{ px: { xs: 2.5, sm: 3 }, pt: 2.5 }}>
              <SectionHeader
                icon={<AllInboxIcon />}
                title="Lot Yield Tracking"
                subtitle="Progress per lot — label and sell-through rates"
                limit={lotsLimit}
                onLimitChange={(val) => { setLotsLimit(val); fetchLots(val); }}
              />
            </Box>
            {loadingLots ? (
              <Box sx={{ p: 3 }}><SectionSkeleton rows={3} height={80} /></Box>
            ) : lotData.length === 0 ? (
              <Box sx={{ p: 4 }}>
                <Typography variant="body2" color="text.disabled">No lot data available</Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)', xl: 'repeat(5, 1fr)' }, gap: 2, p: { xs: 2, sm: 3 } }}>
                {lotData.map((lot) => {
                  const processedPct = lot.totalReceived > 0 ? Math.min(Math.round((lot.totalProcessed / lot.totalReceived) * 100), 100) : 0;
                  const soldPct = lot.totalProcessed > 0 ? Math.min(Math.round((lot.totalSold / lot.totalProcessed) * 100), 100) : 0;
                  const hasFinancials = lot.totalCost !== null && lot.profit !== null;
                  const isProfit = (lot.profit ?? 0) >= 0;

                  return (
                    <Paper key={lot.lotId} elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: '#fafafa', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {/* Lot name */}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#114232', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          📦 {lot.lotName}
                        </Typography>
                        <Chip label={`#${lot.lotId}`} size="small" sx={{ fontWeight: 700, fontSize: '0.65rem', bgcolor: '#f1f5f9' }} />
                      </Box>

                      {/* Progress 1: ทำป้ายเสร็จ / รับมาทั้งหมด */}
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>🏷️ Labelled</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 800 }}>{lot.totalProcessed}/{lot.totalReceived} ({processedPct}%)</Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={processedPct}
                          sx={{ height: 8, borderRadius: 4, bgcolor: '#e2e8f0', '& .MuiLinearProgress-bar': { bgcolor: '#F7C566', borderRadius: 4 } }}
                        />
                      </Box>

                      {/* Progress 2: ขายได้ / ทำป้ายเสร็จ */}
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>🛍️ Sold</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 800 }}>{lot.totalSold}/{lot.totalProcessed} ({soldPct}%)</Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={soldPct}
                          sx={{ height: 8, borderRadius: 4, bgcolor: '#e2e8f0', '& .MuiLinearProgress-bar': { bgcolor: '#114232', borderRadius: 4 } }}
                        />
                      </Box>

                      {/* ยอดขาย (เฉพาะ Owner) */}
                      {isOwner && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 0.5, borderTop: '1px solid', borderColor: 'divider' }}>
                          <Typography variant="caption" color="text.secondary">Revenue</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 800, color: '#114232' }}>
                            ฿{lot.totalRevenue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                          </Typography>
                        </Box>
                      )}

                      {/* Financial details — Owner only (Backend ส่ง null ถ้าเป็น Manager) */}
                      {isOwner && hasFinancials && (
                        <>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">Cost</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>
                              ฿{lot.totalCost!.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 1.5, borderRadius: 2, bgcolor: isProfit ? '#f0fdf4' : '#fff1f2', border: '1px solid', borderColor: isProfit ? '#bbf7d0' : '#fecdd3' }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: isProfit ? '#15803d' : '#b91c1c' }}>
                              {isProfit ? '📈 Profit' : '📉 Loss'}
                            </Typography>
                            <Typography variant="caption" sx={{ fontWeight: 900, color: isProfit ? '#15803d' : '#b91c1c' }}>
                              ฿{Math.abs(lot.profit!).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                            </Typography>
                          </Box>
                        </>
                      )}
                    </Paper>
                  );
                })}
              </Box>
            )}
          </Paper>

        {/* ══════ ROW 5: RECENT TRANSACTIONS ══════ */}
        <Paper elevation={0} sx={{ mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <Box sx={{ px: { xs: 2.5, sm: 3 }, pt: 2.5, pb: 1 }}>
            <SectionHeader
              icon={<ReceiptLongIcon />}
              title="Recent Transactions"
              subtitle="Live feed of the latest completed sales transactions across stores"
              limit={recentLimit}
              onLimitChange={(val) => { setRecentLimit(val); fetchRecentTransactions(val); }}
              actionAfterLimit={
                <Tooltip title="Refresh recent transactions">
                  <IconButton onClick={() => fetchRecentTransactions()} size="small">
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              }
            />
          </Box>

          {loadingRecent ? (
            <Box sx={{ p: 3 }}><SectionSkeleton rows={5} height={40} /></Box>
          ) : recentTransactions.length === 0 ? (
            <Box sx={{ p: 6, textAlign: 'center' }}>
              <Typography variant="body2" color="text.disabled">No recent transactions recorded</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="medium">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary', bgcolor: '#f8fafc' } }}>
                    <TableCell>Receipt / Order</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Cashier</TableCell>
                    <TableCell align="center">Payment</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentTransactions.map((tx) => (
                    <TableRow
                      key={tx.orderId}
                      hover
                      sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.2s' }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 800, color: '#114232' }}>
                            {tx.receiptNumber || `#${tx.orderId}`}
                          </Typography>
                          <Chip label={`ID #${tx.orderId}`} size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                          <AccessTimeIcon sx={{ fontSize: 14 }} />
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {new Date(tx.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.disabled', ml: 0.5 }}>
                            ({new Date(tx.createdAt).toLocaleDateString('th-TH', { day: '2-digit', month: 'short' })})
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PersonIcon sx={{ fontSize: 16, color: '#64748B' }} />
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                            {tx.employeeName || 'Unknown Staff'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={tx.paymentMethod || 'CASH'}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.7rem',
                            bgcolor: (tx.paymentMethod || '').toUpperCase().includes('TRANSFER') || (tx.paymentMethod || '').toUpperCase().includes('QR')
                              ? '#eff6ff'
                              : '#f0fdf4',
                            color: (tx.paymentMethod || '').toUpperCase().includes('TRANSFER') || (tx.paymentMethod || '').toUpperCase().includes('QR')
                              ? '#2563eb'
                              : '#16a34a',
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#0f172a' }}>
                          ฿{(tx.netAmount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <CustomButton
                          size="small"
                          variant="outlined"
                          onClick={() => handleOpenDetail(tx.orderId)}
                          sx={{ minWidth: 70, height: 28, fontSize: '0.75rem', fontWeight: 700, borderRadius: 1.5 }}
                        >
                          View
                        </CustomButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
          </>
        )}
      </Box>

      {/* ══════ ORDER DETAIL MODAL ══════ */}

      <OrderDetailModal
        open={detailModalOpen}
        onClose={handleCloseDetail}
        orderId={selectedOrderId}
      />

      {/* ══════ SNACKBAR ══════ */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snackbar.severity} variant="filled" sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Dashboard;
