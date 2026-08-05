import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  MenuItem,
  CircularProgress,
  Pagination,
  IconButton,
  Tooltip,
  Snackbar,
  Alert
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomTextField, CustomButton } from '../../components';
import { auditLogService, type RefundLogResponse, type LogQueryRequest } from '../../services/auditLogService';
import type { EmployeeSummaryDto } from '../../types/auth';
import { OrderDetailModal } from '../../modals';
import { useAppSelector } from '../../store/hooks';
import { AuditLogExecutiveReportModal } from '../../modals/AuditLogExecutiveReportModal';

interface RefundLogsTabProps {
  employees: EmployeeSummaryDto[];
}

export const RefundLogsTab: React.FC<RefundLogsTabProps> = ({ employees }) => {
  const { user } = useAppSelector((state) => state.auth);
  const isOwner = user?.role === 'Owner';

  const [logs, setLogs] = useState<RefundLogResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'error' | 'success' }>({ open: false, message: '', severity: 'error' });

  // Selected Order for Modal
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const query: LogQueryRequest = {
        from: startDate || undefined,
        to: endDate || undefined,
        employeeId: employeeId ? Number(employeeId) : undefined,
        page,
        pageSize: 20
      };
      const res = await auditLogService.getRefundLogs(query);
      
      const items = res?.items || [];
      setLogs(items);
      setTotalPages(res?.totalPages || 1);
      setTotalItems(res?.totalItems || items.length);
    } catch (err: any) {
      console.error('Error fetching refund logs:', err);
      setSnackbar({ open: true, message: err.message || 'Failed to load refund logs', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 1) {
      setPage(1);
    } else {
      fetchLogs();
    }
  };

  const handleResetFilters = () => {
    setStartDate('');
    setEndDate('');
    setEmployeeId('');
    if (page !== 1) {
      setPage(1);
    } else {
      setTimeout(() => fetchLogs(), 0);
    }
  };

  return (
    <Box className="space-y-4">
      {/* Filter Bar */}
      <Paper elevation={0} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSearchSubmit}>
          <Box className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 items-end">
            <CustomTextField
              fullWidth
              size="small"
              type="date"
              label="From Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />

            <CustomTextField
              fullWidth
              size="small"
              type="date"
              label="To Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />

            <CustomTextField
              select
              fullWidth
              size="small"
              label="Filter by Employee"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
            >
              <MenuItem value="">All Employees</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.roleName})
                </MenuItem>
              ))}
            </CustomTextField>
          </Box>

          {/* Action buttons row */}
          <Box className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
            <Box className="w-full sm:w-auto">
              {isOwner && (
                <CustomButton
                  variant="contained"
                  color="secondary"
                  onClick={() => setExportModalOpen(true)}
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
                  Export Refund Transactions Report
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
                Filter Logs
              </CustomButton>
            </Box>
          </Box>
        </form>
      </Paper>

      {/* Table Section */}
      <Paper className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
        <Box className="p-4 bg-amber-50/60 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-amber-900 flex items-center gap-2">
            <ReceiptLongIcon className="text-amber-600" />
            Refund Authorization & Transaction Trails
          </Typography>
          <Typography variant="body2" className="text-slate-500 font-semibold">
            Total Items: <span className="text-primary font-bold">{totalItems}</span>
          </Typography>
        </Box>

        <TableContainer>
          <Table size="medium">
            <TableHead sx={{ bgcolor: '#FEF3C7' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Date & Time</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Receipt #</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Product Name</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Cashier / Seller</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Approved By</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Qty</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Refund Amount</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#78350F', py: 1.5 }}>Reason</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" className="text-slate-400 mt-2">Loading refund logs...</Typography>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" className="text-slate-400 font-medium">No refund transaction logs found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} sx={{ '&:hover': { bgcolor: '#FFFBEB' } }}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#B45309' }}>#{log.id}</TableCell>
                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary', fontWeight: 500 }}>
                      {new Date(log.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell>
                      <Box className="flex items-center gap-1.5">
                        <Typography sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E293B' }}>
                          {log.receiptNumber || `Order #${log.orderId}`}
                        </Typography>
                        <Tooltip title="View Order Details & Slip in Modal">
                          <IconButton
                            size="small"
                            onClick={() => setSelectedOrderId(log.orderId)}
                            sx={{
                              bgcolor: 'amber.100',
                              color: 'amber.900',
                              '&:hover': { bgcolor: 'amber.200' },
                              p: 0.5
                            }}
                          >
                            <VisibilityIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: '#1E293B' }}>
                      {log.productName || 'Unknown Product'}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: '#475569' }}>
                      {log.employeeName || 'Unknown'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={log.approvedByName || 'Manager'}
                        size="small"
                        color="secondary"
                        variant="outlined"
                        sx={{ fontWeight: 600, borderRadius: 2 }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#B45309' }}>
                      {log.quantity}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: 'error.main', fontSize: '0.875rem' }}>
                      ฿{log.refundAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 220, color: '#475569', fontSize: '0.85rem' }}>
                      {log.reason || '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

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

      <OrderDetailModal
        open={!!selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        orderId={selectedOrderId}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled" sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <AuditLogExecutiveReportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        logType="refund"
        filters={{
          from: startDate,
          to: endDate,
          employeeId: employeeId ? Number(employeeId) : undefined,
        }}
      />
    </Box>
  );
};
