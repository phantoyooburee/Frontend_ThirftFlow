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
import SecurityIcon from '@mui/icons-material/Security';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomTextField, CustomButton } from '../../components';
import { auditLogService, type AuthLogResponse, type LogQueryRequest } from '../../services/auditLogService';
import type { EmployeeSummaryDto } from '../../types/auth';
import { useAppSelector } from '../../store/hooks';
import { AuditLogExecutiveReportModal } from '../../modals/AuditLogExecutiveReportModal';

interface AuthLogsTabProps {
  employees: EmployeeSummaryDto[];
}

export const AuthLogsTab: React.FC<AuthLogsTabProps> = ({ employees }) => {
  const { user } = useAppSelector((state) => state.auth);
  const isOwner = user?.role === 'Owner';

  const [logs, setLogs] = useState<AuthLogResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'error' | 'success' }>({ open: false, message: '', severity: 'error' });

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [employeeId, setEmployeeId] = useState<string>('');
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
        action: actionFilter || undefined,
        page,
        pageSize: 20
      };
      const res = await auditLogService.getAuthLogs(query);

      const items = res?.items || [];

      setLogs(items);
      setTotalPages(res?.totalPages || 1);
      setTotalItems(res?.totalItems || items.length);
    } catch (err: any) {
      console.error('Error fetching auth logs:', err);
      setSnackbar({ open: true, message: err.message || 'Failed to load authentication logs', severity: 'error' });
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
    setActionFilter('');
    if (page !== 1) {
      setPage(1);
    } else {
      setTimeout(() => fetchLogs(), 0);
    }
  };

  const formatActionName = (act: string) => {
    const map: Record<string, string> = {
      'LOGIN_SUCCESS': 'Login Success',
      'LOGIN_FAILED': 'Login Failed',
      'LOGOUT': 'Logout',
      'ADMIN_FORCE_RESET_PIN_SUCCESS': 'Admin Reset PIN',
      'RESET_PIN_SUCCESS': 'Reset PIN',
      'CHANGE_PIN_SUCCESS': 'Change PIN',
      'CHANGE_PASSWORD_SUCCESS': 'Change Password',
      'UPDATE_PROFILE_SUCCESS': 'Update Profile',
      'CREATE_EMPLOYEE_SUCCESS': 'Create Employee',
      'DEACTIVATE_EMPLOYEE_SUCCESS': 'Deactivate Employee',
      'ACTIVATE_EMPLOYEE_SUCCESS': 'Activate Employee',
      'INVITE_EMPLOYEE_SUCCESS': 'Invite Employee',
    };
    if (map[act]) return map[act];
    return (act || 'Unknown Action')
      .replace(/_SUCCESS$/i, '')
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const renderActionChip = (act: string) => {
    const s = (act || '').toUpperCase();
    const label = formatActionName(act);

    let bg = '#F1F5F9';
    let text = '#334155';
    let border = '#E2E8F0';
    let dot = '#64748B';

    if (s.includes('FAILED') || s.includes('DELETE') || s.includes('DEACTIVATE')) {
      bg = '#FEF2F2'; text = '#991B1B'; border = '#FECACA'; dot = '#EF4444';
    } else if (s.includes('LOGIN') || s.includes('ACTIVATE') || s.includes('CREATE')) {
      bg = '#F0FDF4'; text = '#166534'; border = '#BBF7D0'; dot = '#22C55E';
    } else if (s.includes('PIN') || s.includes('PASSWORD') || s.includes('UPDATE') || s.includes('PROFILE')) {
      bg = '#FFFBEB'; text = '#92400E'; border = '#FDE68A'; dot = '#F59E0B';
    } else if (s.includes('ROLE') || s.includes('INVITE')) {
      bg = '#EFF6FF'; text = '#1E40AF'; border = '#BFDBFE'; dot = '#3B82F6';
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
              label="Employee"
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
              label="Action"
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
            >
              <MenuItem value="">All Actions</MenuItem>
              <MenuItem value="LOGIN_SUCCESS">Login Success</MenuItem>
              <MenuItem value="LOGIN_FAILED">Login Failed</MenuItem>
              <MenuItem value="LOGOUT_SUCCESS">Logout</MenuItem>
              <MenuItem value="REGISTER_SUCCESS">Register Success</MenuItem>
              <MenuItem value="REGISTER_FAILED">Register Failed</MenuItem>
              <MenuItem value="INVITE_EMPLOYEE_SUCCESS">Invite Success</MenuItem>
              <MenuItem value="INVITE_EMPLOYEE_FAILED">Invite Failed</MenuItem>
              <MenuItem value="UPDATE_PROFILE_SUCCESS">Update Profile</MenuItem>
              <MenuItem value="CHANGE_PASSWORD_SUCCESS">Change Password Success</MenuItem>
              <MenuItem value="CHANGE_PASSWORD_FAILED">Change Password Failed</MenuItem>
              <MenuItem value="FORGOT_PASSWORD_SUCCESS">Forgot Password Success</MenuItem>
              <MenuItem value="FORGOT_PASSWORD_FAILED">Forgot Password Failed</MenuItem>
              <MenuItem value="RESET_PASSWORD_SUCCESS">Reset Password Success</MenuItem>
              <MenuItem value="RESET_PASSWORD_FAILED">Reset Password Failed</MenuItem>
              <MenuItem value="CHANGE_PIN_SUCCESS">Change PIN Success</MenuItem>
              <MenuItem value="CHANGE_PIN_FAILED">Change PIN Failed</MenuItem>
              <MenuItem value="RESET_PIN_SUCCESS">Reset PIN Success</MenuItem>
              <MenuItem value="RESET_PIN_FAILED">Reset PIN Failed</MenuItem>
              <MenuItem value="ADMIN_FORCE_RESET_PIN_SUCCESS">Admin Force Reset PIN</MenuItem>
              <MenuItem value="CHANGE_ROLE_SUCCESS">Change Role Success</MenuItem>
              <MenuItem value="ACCOUNT_ACTIVATED">Account Activated</MenuItem>
              <MenuItem value="ACCOUNT_DEACTIVATED">Account Deactivated</MenuItem>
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
                  Export Auth & Security Report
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
        <Box className="p-4 bg-sky-50/50 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-sky-900 flex items-center gap-2">
            <SecurityIcon className="text-sky-600" />
            Authentication & Security Trails
          </Typography>
          <Typography variant="body2" className="text-slate-500 font-semibold">
            Total Items: <span className="text-primary font-bold">{totalItems}</span>
          </Typography>
        </Box>

        <TableContainer>
          <Table size="medium">
            <TableHead sx={{ bgcolor: '#F0F9FF' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>Timestamp</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>Action</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>Employee / Actor</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>Target Email</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>IP Address</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#0369A1', py: 1.5 }}>Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" className="text-slate-400 mt-2">Loading authentication logs...</Typography>
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" className="text-slate-400 font-medium">No authentication logs found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} sx={{ '&:hover': { bgcolor: '#F8FAFC' } }}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, color: '#0284C7' }}>#{log.id}</TableCell>
                    <TableCell sx={{ fontSize: '0.85rem', color: 'text.secondary', fontWeight: 500 }}>
                      {new Date(log.timestamp).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell>{renderActionChip(log.action)}</TableCell>
                    <TableCell sx={{ fontWeight: 500, color: '#1E293B' }}>
                      {log.employeeName || log.actorName || '-'}
                      {log.actorName && log.employeeName && log.actorName !== log.employeeName && (
                        <Typography variant="caption" sx={{ display: 'block' }} color="text.secondary">
                          by: {log.actorName}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary', fontSize: '0.85rem' }}>
                      {log.targetEmail || '-'}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#64748B' }}>
                      {log.ipAddress || '127.0.0.1'}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 280, color: '#334155', fontSize: '0.85rem' }}>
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
        logType="auth"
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
