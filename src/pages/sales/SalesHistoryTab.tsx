import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Pagination,
  Stack,
  CircularProgress,
  InputAdornment,
  Tooltip,
  Snackbar,
  Alert
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ClearIcon from '@mui/icons-material/Clear';
import HistoryIcon from '@mui/icons-material/History';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomTextField, CustomButton } from '../../components';
import { useAppSelector } from '../../store/hooks';
import { salesHistoryService } from '../../services/salesHistoryService';
import type { OrderSummaryDto, SalesHistoryQueryDto, EmployeeSummaryDto, BranchSummaryDto, POSShiftSummaryDto } from '../../services/salesHistoryService';
import { OrderDetailModal } from '../../modals/OrderDetailModal';
import { SalesExecutiveReportModal } from '../../modals/SalesExecutiveReportModal';

interface SalesHistoryTabProps {
  onInitiateRefund?: (receiptNumber: string) => void;
}

export const SalesHistoryTab: React.FC<SalesHistoryTabProps> = ({ onInitiateRefund }) => {
  const { user } = useAppSelector((state) => state.auth);
  const canManageAll = user?.role === 'Owner' || user?.role === 'Manager';
  const isOwner = user?.role === 'Owner';

  // Filter state
  const [searchReceipt, setSearchReceipt] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [status, setStatus] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [branchId, setBranchId] = useState('');
  const [posShiftId, setPosShiftId] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);

  // Data state
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<OrderSummaryDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeSummaryDto[]>([]);
  const [branches, setBranches] = useState<BranchSummaryDto[]>([]);
  const [posShifts, setPosShifts] = useState<POSShiftSummaryDto[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Owner live executive summary state
  const [ownerSummary, setOwnerSummary] = useState<{
    totalOrders: number;
    totalRevenue: number;
    cashRevenue: number;
    transferRevenue: number;
    loadingSummary: boolean;
  }>({
    totalOrders: 0,
    totalRevenue: 0,
    cashRevenue: 0,
    transferRevenue: 0,
    loadingSummary: false,
  });

  // Modal state
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [openExportModal, setOpenExportModal] = useState<boolean>(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const query: SalesHistoryQueryDto = {
        searchReceipt: searchReceipt.trim() || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        employeeId: canManageAll && employeeId ? Number(employeeId) : undefined,
        status: status || undefined,
        paymentMethod: paymentMethod || undefined,
        branchId: canManageAll && branchId ? Number(branchId) : undefined,
        posShiftId: posShiftId ? Number(posShiftId) : undefined,
        page,
        pageSize,
      };

      const res = await salesHistoryService.getSalesHistory(query);
      if (res.result && res.result.value === 'F') {
        setSnackbar({ open: true, message: res.result.message || 'Failed to fetch sales history', severity: 'error' });
      } else if (res.data) {
        setOrders(res.data.items || []);
        setTotalPages(res.data.totalPages || 1);
        setTotalItems(res.data.totalItems || 0);
      }

      // Fetch live executive summary across all records matching current filter (Owner Only)
      if (isOwner) {
        setOwnerSummary((prev) => ({ ...prev, loadingSummary: true }));
        salesHistoryService
          .getSalesHistory({
            searchReceipt: searchReceipt.trim() || undefined,
            startDate: startDate || undefined,
            endDate: endDate || undefined,
            employeeId: canManageAll && employeeId ? Number(employeeId) : undefined,
            status: status || undefined,
            paymentMethod: paymentMethod || undefined,
            branchId: canManageAll && branchId ? Number(branchId) : undefined,
            posShiftId: posShiftId ? Number(posShiftId) : undefined,
            page: 1,
            pageSize: 1000,
          })
          .then((sumRes) => {
            const allItems = sumRes.data?.items || [];
            const totalRev = allItems
              .filter((o) => (o.status || '').toUpperCase() !== 'REFUNDED')
              .reduce((sum, o) => sum + (o.netAmount || 0), 0);
            const cashRev = allItems
              .filter((o) => (o.paymentMethod || '').toUpperCase() === 'CASH' && (o.status || '').toUpperCase() !== 'REFUNDED')
              .reduce((sum, o) => sum + (o.netAmount || 0), 0);
            const transferRev = allItems
              .filter((o) => (o.paymentMethod || '').toUpperCase() === 'TRANSFER' && (o.status || '').toUpperCase() !== 'REFUNDED')
              .reduce((sum, o) => sum + (o.netAmount || 0), 0);

            setOwnerSummary({
              totalOrders: sumRes.data?.totalItems || allItems.length,
              totalRevenue: totalRev,
              cashRevenue: cashRev,
              transferRevenue: transferRev,
              loadingSummary: false,
            });
          })
          .catch(() => {
            setOwnerSummary((prev) => ({ ...prev, loadingSummary: false }));
          });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Error fetching sales history';
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, [searchReceipt, startDate, endDate, employeeId, status, paymentMethod, branchId, posShiftId, page, pageSize, canManageAll, isOwner]);

  useEffect(() => {
    fetchHistory();
  }, [page]); // Re-fetch on page change automatically

  useEffect(() => {
    if (canManageAll) {
      salesHistoryService.getEmployees().then((res) => {
        if (res?.data) setEmployees(res.data);
      }).catch((err) => console.error('Failed to load employees for filter:', err));

      salesHistoryService.getBranches().then((res) => {
        if (res?.data) setBranches(res.data);
      }).catch((err) => console.error('Failed to load branches for filter:', err));
    }
  }, [canManageAll]);

  useEffect(() => {
    salesHistoryService.getPOSShifts(branchId ? Number(branchId) : undefined).then((res) => {
      if (res?.data) setPosShifts(res.data);
    }).catch((err) => console.error('Failed to load shifts for filter:', err));
  }, [branchId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 1) {
      setPage(1); // Changing page to 1 triggers fetchHistory via useEffect
    } else {
      fetchHistory();
    }
  };

  const handleResetFilters = () => {
    setSearchReceipt('');
    setStartDate('');
    setEndDate('');
    setEmployeeId('');
    setStatus('');
    setPaymentMethod('');
    setBranchId('');
    setPosShiftId('');
    if (page !== 1) {
      setPage(1);
    } else {
      setTimeout(() => fetchHistory(), 0);
    }
  };

  const getStatusChip = (st: string) => {
    const s = (st || '').toUpperCase();
    if (s === 'COMPLETED') return <Chip label="COMPLETED" color="success" size="small" className="font-bold shadow-sm" />;
    if (s === 'REFUNDED') return <Chip label="REFUNDED" color="secondary" size="small" className="font-bold shadow-sm" />;
    if (s === 'PARTIAL_REFUNDED' || s === 'PARTIAL REFUNDED') {
      return (
        <Chip
          label="PARTIAL REFUNDED"
          size="small"
          sx={{
            bgcolor: '#fef08a',
            color: '#854d0e',
            fontWeight: 800,
            border: '1px solid #eab308',
            boxShadow: 1,
          }}
        />
      );
    }
    return <Chip label={s || 'UNKNOWN'} size="small" className="font-bold" />;
  };

  return (
    <Box className="flex flex-col gap-6">
      {/* Filter Bar */}
      <Paper elevation={0} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSearchSubmit}>
          <Box className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
            {/* Receipt Search */}
            <Box>
              <CustomTextField
                fullWidth
                size="small"
                label="Filter by Receipt #"
                placeholder="e.g. REC-2026..."
                value={searchReceipt}
                onChange={(e) => setSearchReceipt(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" className="text-slate-400" />
                    </InputAdornment>
                  ),
                  endAdornment: searchReceipt ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearchReceipt('')}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />
            </Box>

            {/* Start Date */}
            <Box>
              <CustomTextField
                fullWidth
                size="small"
                type="date"
                label="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Box>

            {/* End Date */}
            <Box>
              <CustomTextField
                fullWidth
                size="small"
                type="date"
                label="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Box>

            {/* Status Dropdown */}
            <Box>
              <CustomTextField
                select
                fullWidth
                size="small"
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="COMPLETED">Completed</MenuItem>
                <MenuItem value="REFUNDED">Refunded</MenuItem>
                <MenuItem value="PARTIAL_REFUNDED">Partial Refunded</MenuItem>
              </CustomTextField>
            </Box>

            {/* Payment Method Dropdown */}
            <Box>
              <CustomTextField
                select
                fullWidth
                size="small"
                label="Payment Method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <MenuItem value="">All Payment Methods</MenuItem>
                <MenuItem value="CASH">Cash</MenuItem>
                <MenuItem value="TRANSFER">Transfer</MenuItem>
              </CustomTextField>
            </Box>

            {/* Seller Dropdown */}
            <Box className="w-full">
              {canManageAll ? (
                <CustomTextField
                  select
                  fullWidth
                  size="small"
                  label="Filter by Seller"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                >
                  <MenuItem value="">All Sellers / Employees</MenuItem>
                  {employees.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id.toString()}>
                      {emp.firstName} {emp.lastName} ({emp.roleName})
                    </MenuItem>
                  ))}
                </CustomTextField>
              ) : (
                <Chip
                  label={`👤 Seller: ${user?.name || user?.username || 'You'}`}
                  color="primary"
                  variant="outlined"
                  size="small"
                  className="font-medium px-2 py-4 w-full"
                />
              )}
            </Box>

            {/* Branch Dropdown */}
            <Box className="w-full">
              {canManageAll ? (
                <CustomTextField
                  select
                  fullWidth
                  size="small"
                  label="Filter by Branch"
                  value={branchId}
                  onChange={(e) => {
                    setBranchId(e.target.value);
                    setPosShiftId(''); // reset shift when branch changes
                  }}
                >
                  <MenuItem value="">All Branches</MenuItem>
                  {branches.map((b) => (
                    <MenuItem key={b.id} value={b.id.toString()}>
                      {b.branchName} {b.branchCode ? `(${b.branchCode})` : ''}
                    </MenuItem>
                  ))}
                </CustomTextField>
              ) : (
                <Chip
                  label={`🏬 Branch #${user?.branchId || 1}`}
                  color="default"
                  variant="outlined"
                  size="small"
                  className="font-medium px-2 py-4 w-full"
                />
              )}
            </Box>

            {/* POS Shift Dropdown */}
            <Box className="w-full">
              <CustomTextField
                select
                fullWidth
                size="small"
                label="Filter by POS Shift"
                value={posShiftId}
                onChange={(e) => setPosShiftId(e.target.value)}
              >
                <MenuItem value="">All POS Shifts</MenuItem>
                {posShifts.map((s) => {
                  const dateStr = s.startTime || s.openedAt;
                  return (
                    <MenuItem key={s.id} value={s.id.toString()}>
                      Shift #{s.id} {s.shiftNumber ? `(${s.shiftNumber}) ` : ''}{s.employeeName ? `(${s.employeeName}) ` : ''}{dateStr ? `[${new Date(dateStr).toLocaleDateString('th-TH')}] ` : ''}{s.status ? `- ${s.status}` : ''}
                    </MenuItem>
                  );
                })}
              </CustomTextField>
            </Box>
          </Box>

          {/* Action buttons row */}
          <Box className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
            <Box className="w-full sm:w-auto">
              {isOwner && (
                <CustomButton
                  variant="contained"
                  color="secondary"
                  onClick={() => setOpenExportModal(true)}
                  startIcon={<AssessmentIcon />}
                  className="w-full sm:w-auto"
                  sx={{
                    fontWeight: 800,
                    px: 3,
                    py: 1,
                    borderRadius: 2,
                    bgcolor: 'secondary.main',
                    '&:hover': { bgcolor: 'primary.main' },
                  }}
                >
                  Export Executive Report
                </CustomButton>
              )}
            </Box>
            <Box className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <CustomButton
                variant="outlined"
                color="inherit"
                onClick={handleResetFilters}
                startIcon={<RefreshIcon />}
                className="w-full sm:w-auto font-medium"
              >
                Reset
              </CustomButton>
              <CustomButton
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<SearchIcon />}
                className="w-full sm:w-auto font-bold px-6 shadow-sm hover:shadow-md"
              >
                Filter Orders
              </CustomButton>
            </Box>
          </Box>
        </form>
      </Paper>

      {/* OWNER LIVE EXECUTIVE SUMMARY BANNER */}
      {isOwner && (
        <Box
          sx={{
            mb: 2,
            p: 2.5,
            borderRadius: 3,
            bgcolor: 'white',
            boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.07)',
            border: '1px solid #cbd5e1',
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                  bgcolor: '#ecfdf5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #a7f3d0',
                }}
              >
                <AssessmentIcon sx={{ color: '#059669', fontSize: 24 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 900, letterSpacing: 0.5, textTransform: 'uppercase', color: '#0f172a' }}>
                    Owner Executive Revenue Overview
                  </Typography>
                  <Chip
                    label={startDate || endDate || branchId || employeeId || status || paymentMethod ? 'Filtered Summary' : 'All Time Overview'}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: 10.5,
                      fontWeight: 700,
                      bgcolor: '#ecfdf5',
                      color: '#059669',
                      border: '1px solid #a7f3d0',
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: 12, color: '#64748b', mt: 0.25 }}>
                  Live aggregate figures across all transactions matching current filter
                </Typography>
              </Box>
            </Box>

            {/* Stats Grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                width: '100%',
                mt: 2.5,
                pt: 2.5,
                borderTop: '1px solid #cbd5e1',
              }}
            >
              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                  borderRight: { xs: 'none', md: '1px solid #cbd5e1' },
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Total Orders
                </Typography>
                <Typography sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  {ownerSummary.loadingSummary ? '...' : `${ownerSummary.totalOrders.toLocaleString()} Orders`}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                  borderRight: { xs: 'none', md: '1px solid #cbd5e1' },
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#059669', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Cash Sales
                </Typography>
                <Typography sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 900, color: '#047857', mt: 0.5 }}>
                  {ownerSummary.loadingSummary ? '...' : `฿${ownerSummary.cashRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                  borderRight: { xs: 'none', md: '1px solid #cbd5e1' },
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#4f46e5', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Transfer Sales
                </Typography>
                <Typography sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 900, color: '#4338ca', mt: 0.5 }}>
                  {ownerSummary.loadingSummary ? '...' : `฿${ownerSummary.transferRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#2563eb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Total Net Revenue
                </Typography>
                <Typography sx={{ fontSize: { xs: 19, sm: 24 }, fontWeight: 900, color: '#1d4ed8', mt: 0.5 }}>
                  {ownerSummary.loadingSummary ? '...' : `฿${ownerSummary.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Orders Table */}
      <Paper elevation={0} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        <Box className="p-4 bg-amber-50/60 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-amber-900 flex items-center gap-2">
            <HistoryIcon className="text-amber-600" />
            Orders List ({totalItems} records)
          </Typography>
          <Typography variant="caption" className="text-slate-500 font-medium">
            Page {page} of {totalPages}
          </Typography>
        </Box>

        <TableContainer sx={{ maxHeight: { xs: 'calc(100vh - 420px)', md: 'calc(100vh - 360px)' } }}>
          <Table stickyHeader aria-label="sticky table">
            <TableHead>
              <TableRow sx={{ '& th': { bgcolor: '#f8fafc', fontWeight: 'bold', color: '#334155' } }}>
                <TableCell>Receipt #</TableCell>
                <TableCell>Date & Time</TableCell>
                <TableCell>Seller</TableCell>
                <TableCell>Branch / Shift</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="right">Discount</TableCell>
                <TableCell align="right">Net Amount</TableCell>
                <TableCell align="center">Payment</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" className="py-16">
                    <CircularProgress size={36} className="text-primary mb-2" />
                    <Typography variant="body2" color="text.secondary">Loading sales history...</Typography>
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" className="py-16 text-slate-500 font-medium">
                    No orders found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow
                    key={order.orderId}
                    className="hover:bg-primary/5 transition-colors cursor-pointer"
                    onClick={() => setSelectedOrderId(order.orderId)}
                  >
                    <TableCell className="font-bold font-mono text-primary">
                      {order.receiptNumber}
                    </TableCell>
                    <TableCell className="text-slate-600 text-sm font-medium">
                      {new Date(order.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell className="text-slate-800 font-medium">{order.employeeName}</TableCell>
                    <TableCell className="text-slate-700 text-sm font-medium">
                      <div className="font-bold text-slate-800">{order.branchName || 'Unknown'}</div>
                      {order.posShiftId ? (
                        <span className="inline-block px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] font-mono mt-0.5 border border-slate-200">
                          Shift #{order.posShiftId}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell align="right" className="text-slate-600">
                      ฿{order.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="right" className={order.discountAmount > 0 ? 'text-red-600 font-semibold' : 'text-slate-400'}>
                      {order.discountAmount > 0 ? `-฿${order.discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}
                    </TableCell>
                    <TableCell align="right" className="font-black text-slate-900 text-base">
                      ฿{order.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', justifyContent: 'center' }}>
                        <Chip label={order.paymentMethod} size="small" variant="outlined" className="font-bold text-xs uppercase" />
                        {order.paymentMethod === 'TRANSFER' && !order.paymentSlipUrl && (
                          <Tooltip title="Pending Payment Slip">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse cursor-pointer">
                              Pending Payment Slip
                            </span>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell align="center">
                      {getStatusChip(order.status)}
                    </TableCell>
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Stack direction="row" spacing={1} sx={{ justifyContent: 'center' }}>
                        <Tooltip title="View Order Details & Print">
                          <IconButton
                            size="small"
                            color="primary"
                            className="bg-primary/10 hover:bg-primary/20"
                            onClick={() => setSelectedOrderId(order.orderId)}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {order.status !== 'CANCELLED' && onInitiateRefund && (
                          <Tooltip title="Process Refund for this Order">
                            <IconButton
                              size="small"
                              color="warning"
                              className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-700"
                              onClick={() => onInitiateRefund(order.receiptNumber)}
                            >
                              <KeyboardReturnIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <Box className="p-4 bg-slate-50 border-t border-slate-200 flex justify-center">
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_e, val) => setPage(val)}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Box>
        )}
      </Paper>

      {/* Order Detail Modal */}
      <OrderDetailModal
        open={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        orderId={selectedOrderId}
        onInitiateRefund={onInitiateRefund}
      />

      {/* Executive Sales Report Export Modal (Owner Only) */}
      <SalesExecutiveReportModal
        open={openExportModal}
        onClose={() => setOpenExportModal(false)}
        query={{
          searchReceipt: searchReceipt.trim() || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          employeeId: canManageAll && employeeId ? Number(employeeId) : undefined,
          status: status || undefined,
          paymentMethod: paymentMethod || undefined,
          branchId: canManageAll && branchId ? Number(branchId) : undefined,
          posShiftId: posShiftId ? Number(posShiftId) : undefined,
        }}
      />

      {/* Bottom-Right Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2.5, fontWeight: 'bold', boxShadow: 4 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
