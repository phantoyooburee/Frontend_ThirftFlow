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
import SettingsSystemDaydreamIcon from '@mui/icons-material/SettingsSystemDaydream';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomTextField, CustomButton } from '../../components';
import { auditLogService, type SystemActionLogResponse, type LogQueryRequest } from '../../services/auditLogService';
import type { EmployeeSummaryDto } from '../../types/auth';
import { useAppSelector } from '../../store/hooks';
import { AuditLogExecutiveReportModal } from '../../modals/AuditLogExecutiveReportModal';

interface SystemActionLogsTabProps {
  employees: EmployeeSummaryDto[];
}

export const SystemActionLogsTab: React.FC<SystemActionLogsTabProps> = ({ employees }) => {
  const { user } = useAppSelector((state) => state.auth);
  const isOwner = user?.role === 'Owner';

  const [logs, setLogs] = useState<SystemActionLogResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'error' | 'success' }>({ open: false, message: '', severity: 'error' });

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeId, setEmployeeId] = useState<string>('');
  const [targetTable, setTargetTable] = useState<string>('');
  const [actionFilter, setActionFilter] = useState<string>('');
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
        targetTable: targetTable || undefined,
        action: actionFilter || undefined,
        page,
        pageSize: 20
      };
      const res = await auditLogService.getSystemActionLogs(query);

      const items = res?.items || [];
      setLogs(items);
      setTotalPages(res?.totalPages || 1);
      setTotalItems(res?.totalItems || items.length);
    } catch (err: any) {
      console.error('Error fetching system action logs:', err);
      setSnackbar({ open: true, message: err.message || 'Failed to load system action logs', severity: 'error' });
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
    setTargetTable('');
    setActionFilter('');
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

    if (s === 'CREATE_SUCCESS' || s === 'CREATE') { label = 'Create Success'; }
    else if (s === 'CREATE_FAIL') { label = 'Create Failed'; }
    else if (s === 'UPDATE') { label = 'Update Success'; }
    else if (s === 'UPDATE_FAIL') { label = 'Update Failed'; }
    else if (s === 'SOFT_DELETE') { label = 'Deactivated'; }
    else if (s === 'RESTORE') { label = 'Activated'; }
    else {
      label = (act || 'Unknown Action')
        .replace(/_SUCCESS$/i, '')
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (l) => l.toUpperCase());
    }

    if (s.includes('FAIL') || s.includes('DELETE') || s.includes('DEACTIVATE')) {
      bg = '#FEF2F2'; text = '#991B1B'; border = '#FECACA'; dot = '#EF4444';
    } else if (s.includes('CREATE') || s.includes('RESTORE') || s.includes('ACTIVATE') || s.includes('SUCCESS')) {
      bg = '#F0FDF4'; text = '#166534'; border = '#BBF7D0'; dot = '#22C55E';
    } else if (s.includes('UPDATE') || s.includes('EDIT')) {
      bg = '#FFFBEB'; text = '#92400E'; border = '#FDE68A'; dot = '#F59E0B';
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
              label="Target Table"
              value={targetTable}
              onChange={(e) => setTargetTable(e.target.value)}
            >
              <MenuItem value="">All Tables</MenuItem>
              <MenuItem value="Branches">Branches</MenuItem>
              <MenuItem value="Categories">Categories</MenuItem>
              <MenuItem value="Employees">Employees</MenuItem>
              <MenuItem value="Orders">Orders</MenuItem>
              <MenuItem value="ProductLots">ProductLots</MenuItem>
              <MenuItem value="Products">Products</MenuItem>
              <MenuItem value="Promotions">Promotions</MenuItem>
              <MenuItem value="Refunds">Refunds</MenuItem>
              <MenuItem value="StoreProfiles">StoreProfiles</MenuItem>
              <MenuItem value="Suppliers">Suppliers</MenuItem>
              <MenuItem value="Users">Users</MenuItem>
            </CustomTextField>

            <CustomTextField
              select
              fullWidth
              size="small"
              label="Action Type"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <MenuItem value="">All Action Types</MenuItem>
              <MenuItem value="CREATE_SUCCESS">Create Success</MenuItem>
              <MenuItem value="CREATE_FAIL">Create Failed</MenuItem>
              <MenuItem value="UPDATE">Update Success</MenuItem>
              <MenuItem value="UPDATE_FAIL">Update Failed</MenuItem>
              <MenuItem value="SOFT_DELETE">Deactivated (Soft Delete)</MenuItem>
              <MenuItem value="RESTORE">Activated (Restore)</MenuItem>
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
                  Export System Operations Report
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
        <Box className="p-4 bg-purple-50/60 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-purple-900 flex items-center gap-2">
            <SettingsSystemDaydreamIcon className="text-purple-600" />
            System Operations & Database Actions
          </Typography>
          <Typography variant="body2" className="text-slate-500 font-semibold">
            Total Items: <span className="text-primary font-bold">{totalItems}</span>
          </Typography>
        </Box>

        <TableContainer>
          <Table size="medium">
            <TableHead sx={{ bgcolor: '#F3E8FF' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>Date & Time</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>Employee</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>Action Type</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>Target Table</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>Record ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#6B21A8', py: 1.5 }}>Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" className="text-slate-400 mt-2">Loading system action logs...</Typography>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" className="text-slate-400 font-medium">No system action logs found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} sx={{ '&:hover': { bgcolor: '#F8FAFC' } }}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#7E22CE' }}>#{log.id}</TableCell>
                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary', fontWeight: 500 }}>
                      {new Date(log.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: '#1E293B' }}>
                      {log.employeeName || 'Unknown'}
                    </TableCell>
                    <TableCell>{renderActionChip(log.actionType)}</TableCell>
                    <TableCell>
                      <Chip label={log.targetTable || 'System'} size="small" sx={{ fontWeight: 600, bgcolor: 'purple.100', color: 'purple.900' }} />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#475569' }}>
                      {log.targetRecordId ? `#${log.targetRecordId}` : '-'}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 300, color: '#334155', fontSize: '0.85rem' }}>
                      {log.details || '-'}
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
        logType="system"
        filters={{
          from: startDate,
          to: endDate,
          employeeId: employeeId ? Number(employeeId) : undefined,
          action: actionFilter,
        }}
      />
    </Box>
  );
};
