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
  Snackbar,
  Alert
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import StorefrontIcon from '@mui/icons-material/Storefront';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomTextField, CustomButton } from '../../components';
import { auditLogService, type POSShiftLogResponse, type LogQueryRequest } from '../../services/auditLogService';
import type { EmployeeSummaryDto } from '../../types/auth';
import { useAppSelector } from '../../store/hooks';
import { AuditLogExecutiveReportModal } from '../../modals/AuditLogExecutiveReportModal';

interface POSShiftLogsTabProps {
  employees: EmployeeSummaryDto[];
}

export const POSShiftLogsTab: React.FC<POSShiftLogsTabProps> = ({ employees }) => {
  const { user } = useAppSelector((state) => state.auth);
  const isOwner = user?.role === 'Owner';

  const [logs, setLogs] = useState<POSShiftLogResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'error' | 'success' }>({ open: false, message: '', severity: 'error' });

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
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
        status: statusFilter || undefined,
        page,
        pageSize: 20
      };
      const res = await auditLogService.getPOSShiftLogs(query);

      const items = res?.items || [];

      setLogs(items);
      setTotalPages(res?.totalPages || 1);
      setTotalItems(res?.totalItems || items.length);
    } catch (err: any) {
      console.error('Error fetching POS shift logs:', err);
      setSnackbar({ open: true, message: err.message || 'Failed to load POS shift logs', severity: 'error' });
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
    setStatusFilter('');
    if (page !== 1) {
      setPage(1);
    } else {
      setTimeout(() => fetchLogs(), 0);
    }
  };

  const renderStatusChip = (st: string) => {
    const s = (st || '').toUpperCase();
    if (s.includes('CLOSED')) return <Chip label={st} color="success" size="small" sx={{ fontWeight: 800, borderRadius: 2 }} />;
    if (s.includes('OPEN')) return <Chip label={st} color="info" size="small" sx={{ fontWeight: 800, borderRadius: 2 }} />;
    if (s.includes('DISCREPANCY') || s.includes('SHORT')) return <Chip label={st} color="error" size="small" sx={{ fontWeight: 800, borderRadius: 2 }} />;
    return <Chip label={st || 'UNKNOWN'} color="primary" variant="outlined" size="small" sx={{ fontWeight: 800, borderRadius: 2 }} />;
  };

  const formatCurrency = (val: number) => {
    return `฿${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <Box className="space-y-4">
      {/* Filter Bar */}
      <Paper elevation={0} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSearchSubmit}>
          <Box className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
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
              label="Filter by Cashier / Employee"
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

            <CustomTextField
              select
              fullWidth
              size="small"
              label="Shift Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="OPEN">Open</MenuItem>
              <MenuItem value="CLOSED">Closed</MenuItem>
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
                  Export POS Shift Report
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
        <Box className="p-4 bg-teal-50/70 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-teal-900 flex items-center gap-2">
            <StorefrontIcon className="text-teal-600" />
            POS Shift & Cash Drawer Reconciliation Logs
          </Typography>
          <Typography variant="body2" className="text-slate-500 font-semibold">
            Total Items: <span className="text-primary font-bold">{totalItems}</span>
          </Typography>
        </Box>

        <TableContainer>
          <Table size="medium">
            <TableHead sx={{ bgcolor: '#CCFBF1' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Branch</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Cashier / Seller</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Shift Duration</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Starting Cash</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Cash In</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Cash Out</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Expected Cash</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Actual Cash</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Difference</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0F766E', py: 1.5 }}>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" className="text-slate-400 mt-2">Loading POS shift logs...</Typography>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" className="text-slate-400 font-medium">No POS shift reconciliation logs found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => {
                  const isShortage = log.difference < 0;
                  return (
                    <TableRow key={log.id} sx={{ '&:hover': { bgcolor: '#F0FDFA' } }}>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#0D9488' }}>#{log.id}</TableCell>
                      <TableCell sx={{ fontWeight: 500, color: '#1E293B' }}>{log.branchName || `Branch #${log.branchId}`}</TableCell>
                      <TableCell sx={{ fontWeight: 500, color: '#1E293B' }}>{log.employeeName || 'Unknown'}</TableCell>
                      <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
                        <Box>
                          <Typography variant="caption" sx={{ display: 'block', fontWeight: 500, color: '#334155' }}>
                            Start: {new Date(log.startTime).toLocaleString('en-GB')}
                          </Typography>
                          {log.endTime ? (
                            <Typography variant="caption" sx={{ display: 'block', fontWeight: 500, color: '#64748B' }}>
                              End: {new Date(log.endTime).toLocaleString('en-GB')}
                            </Typography>
                          ) : (
                            <Typography variant="caption" sx={{ display: 'block', fontWeight: 600, color: '#0284C7' }}>
                              ⚡ Currently Active
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 500, color: '#475569', fontFamily: 'monospace' }}>
                        {formatCurrency(log.startingCash)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 500, color: '#10B981', fontFamily: 'monospace' }}>
                        {log.cashInAmount > 0 ? `${formatCurrency(log.cashInAmount)}` : '-'}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 500, color: '#F43F5E', fontFamily: 'monospace' }}>
                        {log.cashOutAmount > 0 ? `${formatCurrency(log.cashOutAmount)}` : '-'}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 500, color: '#334155', fontFamily: 'monospace' }}>
                        {formatCurrency(log.expectedCash)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#0F172A', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                        {formatCurrency(log.actualCash)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.875rem' }}>
                        {log.difference === 0 ? (
                          <span className="text-emerald-600">฿0.00 ✓</span>
                        ) : isShortage ? (
                          <Chip
                            label={formatCurrency(log.difference)}
                            size="small"
                            color="error"
                            sx={{ fontWeight: 600, borderRadius: 1.5 }}
                          />
                        ) : (
                          <Chip
                            label={`+${formatCurrency(log.difference)}`}
                            size="small"
                            color="info"
                            sx={{ fontWeight: 600, borderRadius: 1.5 }}
                          />
                        )}
                      </TableCell>
                      <TableCell>{renderStatusChip(log.status)}</TableCell>
                      <TableCell sx={{ maxWidth: 200, color: '#475569', fontSize: '0.85rem' }}>
                        {log.remarks || '-'}
                      </TableCell>
                    </TableRow>
                  );
                })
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
        logType="pos"
        filters={{
          from: startDate,
          to: endDate,
          employeeId: employeeId ? Number(employeeId) : undefined,
        }}
      />
    </Box>
  );
};
