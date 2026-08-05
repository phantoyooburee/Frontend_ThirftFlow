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
  MenuItem,

  CircularProgress,
  Pagination,
  Snackbar,
  Alert
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomTextField, CustomButton } from '../../components';
import { auditLogService, type InventoryLogResponse, type LogQueryRequest } from '../../services/auditLogService';
import type { EmployeeSummaryDto } from '../../types/auth';
import { useAppSelector } from '../../store/hooks';
import { AuditLogExecutiveReportModal } from '../../modals/AuditLogExecutiveReportModal';

interface InventoryLogsTabProps {
  employees: EmployeeSummaryDto[];
}

export const InventoryLogsTab: React.FC<InventoryLogsTabProps> = ({ employees }) => {
  const { user } = useAppSelector((state) => state.auth);
  const isOwner = user?.role === 'Owner';

  const [logs, setLogs] = useState<InventoryLogResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'error' | 'success' }>({ open: false, message: '', severity: 'error' });

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [actionType, setActionType] = useState<string>('');
  const [searchProduct, setSearchProduct] = useState<string>('');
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
        action: actionType || undefined,
        searchKeyword: searchProduct.trim() || undefined,
        page,
        pageSize: 20
      };
      const res = await auditLogService.getInventoryLogs(query);

      const items = res?.items || [];

      setLogs(items);
      setTotalPages(res?.totalPages || 1);
      setTotalItems(res?.totalItems || items.length);
    } catch (err: any) {
      console.error('Error fetching inventory logs:', err);
      setSnackbar({ open: true, message: err.message || 'Failed to load inventory logs', severity: 'error' });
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
    setActionType('');
    setSearchProduct('');
    if (page !== 1) {
      setPage(1);
    } else {
      setTimeout(() => fetchLogs(), 0);
    }
  };

  const renderActionChip = (act: string) => {
    const s = (act || '').toUpperCase();
    let label = act || 'Unknown Action';

    let bg = '#F1F5F9';
    let text = '#334155';
    let border = '#E2E8F0';
    let dot = '#64748B';

    if (s === 'PRODUCT_CREATED') { label = 'Initial Stock'; bg = '#EFF6FF'; text = '#1E40AF'; border = '#BFDBFE'; dot = '#3B82F6'; }
    else if (s === 'IN_RESTOCK') { label = 'Restock (+)'; bg = '#F0FDF4'; text = '#166534'; border = '#BBF7D0'; dot = '#22C55E'; }
    else if (s === 'IN_ADJUST') { label = 'Stock Adjust (+)'; bg = '#F0FDF4'; text = '#166534'; border = '#BBF7D0'; dot = '#22C55E'; }
    else if (s === 'IN_RETURN') { label = 'Customer Return (+)'; bg = '#F0FDF4'; text = '#166534'; border = '#BBF7D0'; dot = '#22C55E'; }
    else if (s === 'OUT_DAMAGE') { label = 'Damaged (-)'; bg = '#FEF2F2'; text = '#991B1B'; border = '#FECACA'; dot = '#EF4444'; }
    else if (s === 'OUT_LOSS') { label = 'Lost (-)'; bg = '#FEF2F2'; text = '#991B1B'; border = '#FECACA'; dot = '#EF4444'; }
    else if (s === 'OUT_SALE' || s === 'SALE') { label = 'Sold (-)'; bg = '#FEF2F2'; text = '#991B1B'; border = '#FECACA'; dot = '#EF4444'; }
    else {
      label = (act || 'Unknown Action')
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (l) => l.toUpperCase());

      if (s.includes('IN') || s.includes('ADD')) { bg = '#F0FDF4'; text = '#166534'; border = '#BBF7D0'; dot = '#22C55E'; }
      else if (s.includes('OUT') || s.includes('REMOVE')) { bg = '#FEF2F2'; text = '#991B1B'; border = '#FECACA'; dot = '#EF4444'; }
      else if (s.includes('ADJUST') || s.includes('UPDATE')) { bg = '#FFFBEB'; text = '#92400E'; border = '#FDE68A'; dot = '#F59E0B'; }
    }

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10.5px',
          borderRadius: '9999px',
          backgroundColor: bg,
          color: text,
          border: `1px solid ${border}`,
          fontSize: '0.75rem',
          fontWeight: 700,
          whiteSpace: 'nowrap',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}
      >
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '9999px',
            backgroundColor: dot
          }}
        />
        {label}
      </span>
    );
  };


  return (
    <Box className="space-y-4">
      {/* Filter Bar */}
      <Paper elevation={0} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSearchSubmit}>
          <Box className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 items-end">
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

            <CustomTextField
              select
              fullWidth
              size="small"
              label="Action Type"
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
            >
              <MenuItem value="">All Action Types</MenuItem>
              <MenuItem value="PRODUCT_CREATED">Initial Stock (Created)</MenuItem>
              <MenuItem value="IN_RESTOCK">Stock In (Restock)</MenuItem>
              <MenuItem value="IN_ADJUST">Stock In (Adjustment)</MenuItem>
              <MenuItem value="IN_RETURN">Stock In (Customer Return)</MenuItem>
              <MenuItem value="OUT_DAMAGE">Stock Out (Damaged)</MenuItem>
              <MenuItem value="OUT_LOSS">Stock Out (Lost / Missing)</MenuItem>
            </CustomTextField>

            <CustomTextField
              fullWidth
              size="small"
              label="Search SKU / Product"
              placeholder="e.g. SKU-1001"
              value={searchProduct}
              onChange={(e) => setSearchProduct(e.target.value)}
            />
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
                  Export Inventory Movements Report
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
        <Box className="p-4 bg-emerald-50/50 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-emerald-900 flex items-center gap-2">
            <Inventory2Icon className="text-emerald-600" />
            Inventory Stock Movements & Adjustments
          </Typography>
          <Typography variant="body2" className="text-slate-500 font-semibold">
            Total Items: <span className="text-primary font-bold">{totalItems}</span>
          </Typography>
        </Box>

        <TableContainer>
          <Table size="medium">
            <TableHead sx={{ bgcolor: '#ECFDF5' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>Date & Time</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>Employee</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>Product (SKU & Name)</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>Action</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>Qty Change</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#047857', py: 1.5 }}>Note / Reason</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" className="text-slate-400 mt-2">Loading inventory logs...</Typography>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" className="text-slate-400 font-medium">No inventory movement logs found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} sx={{ '&:hover': { bgcolor: '#F8FAFC' } }}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#059669' }}>#{log.id}</TableCell>
                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary', fontWeight: 500 }}>
                      {new Date(log.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: '#1E293B' }}>
                      {log.employeeName || 'Unknown'}
                    </TableCell>
                    <TableCell>
                      <Box className="flex flex-col">
                        <Typography variant="body2" className="font-medium text-slate-800">
                          {log.productName || 'Unknown Product'}
                        </Typography>
                        <Typography variant="caption" className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded w-fit mt-0.5 font-medium">
                          {log.productSKU || `ID: ${log.productId}`}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{renderActionChip(log.actionType)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                      <span className={log.quantityChanged > 0 ? 'text-emerald-600' : log.quantityChanged < 0 ? 'text-rose-600' : 'text-slate-500'}>
                        {log.quantityChanged > 0 ? `+${log.quantityChanged}` : log.quantityChanged}
                      </span>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 250, color: '#334155', fontSize: '0.85rem' }}>
                      {log.note || '-'}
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
        logType="inventory"
        filters={{
          from: startDate,
          to: endDate,
          employeeId: employeeId ? Number(employeeId) : undefined,
          action: actionType,
        }}
      />
    </Box>
  );
};
