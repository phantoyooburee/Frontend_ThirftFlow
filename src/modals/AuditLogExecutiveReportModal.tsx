import React, { useRef, useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  CircularProgress,
  Divider,
  Paper,
  Chip,
} from '@mui/material';
import PolicyIcon from '@mui/icons-material/Policy';
import PrintIcon from '@mui/icons-material/Print';
import StoreIcon from '@mui/icons-material/Store';
import { useReactToPrint } from 'react-to-print';
import { CustomButton } from '../components';
import { auditLogService, type LogQueryRequest } from '../services/auditLogService';
import { storeService } from '../services/storeService';

export type AuditReportType = 'auth' | 'inventory' | 'refund' | 'system' | 'pos';

interface AuditLogExecutiveReportModalProps {
  open: boolean;
  onClose: () => void;
  logType?: AuditReportType;
  filters?: Record<string, any>;
}

export const AuditLogExecutiveReportModal: React.FC<AuditLogExecutiveReportModalProps> = ({
  open,
  onClose,
  logType = 'auth',
  filters = {},
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [items, setItems] = useState<any[]>([]);
  const [storeProfile, setStoreProfile] = useState<any>(null);

  useEffect(() => {
    if (open) {
      storeService
        .getStoreProfile()
        .then((res) => {
          if (res?.data) setStoreProfile(res.data);
        })
        .catch(() => {});

      const fetchAuditData = async () => {
        setLoading(true);
        try {
          const baseParams: LogQueryRequest = {
            page: 1,
            pageSize: 300,
            from: filters.from,
            to: filters.to,
            employeeId: filters.employeeId ? Number(filters.employeeId) : undefined,
            action: filters.action,
          };

          if (logType === 'auth') {
            const res = await auditLogService.getAuthLogs(baseParams);
            setItems(res.items || []);
          } else if (logType === 'inventory') {
            const res = await auditLogService.getInventoryLogs(baseParams);
            setItems(res.items || []);
          } else if (logType === 'refund') {
            const res = await auditLogService.getRefundLogs(baseParams);
            setItems(res.items || []);
          } else if (logType === 'system') {
            const res = await auditLogService.getSystemActionLogs(baseParams);
            setItems(res.items || []);
          } else if (logType === 'pos') {
            const res = await auditLogService.getPOSShiftLogs(baseParams);
            setItems(res.items || []);
          }
        } catch (err) {
          console.error('Failed to load audit report data:', err);
          setItems([]);
        } finally {
          setLoading(false);
        }
      };
      fetchAuditData();
    }
  }, [open, logType, JSON.stringify(filters)]);

  const getTitle = () => {
    switch (logType) {
      case 'auth':
        return 'AUDIT LOG: AUTHENTICATION & SECURITY TRAILS';
      case 'inventory':
        return 'AUDIT LOG: INVENTORY MOVEMENTS & STOCK AUDIT';
      case 'refund':
        return 'AUDIT LOG: REFUND & RETURN COMPLIANCE';
      case 'system':
        return 'AUDIT LOG: SYSTEM OPERATIONS & OVERRIDES';
      case 'pos':
        return 'AUDIT LOG: POS SHIFT & CASH RECONCILIATION';
      default:
        return 'EXECUTIVE AUDIT & COMPLIANCE REPORT';
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `ThriftFlow_${logType.toUpperCase()}_Report_${new Date().toISOString().slice(0, 10)}`,
    pageStyle: `
      @page {
        size: A4 landscape;
        margin: 10mm;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          background: white;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        #printable-audit-report {
          width: 100% !important;
          box-shadow: none !important;
          border: none !important;
          background: white !important;
        }
        #printable-audit-report table {
          width: 100% !important;
          max-width: 100% !important;
        }
      }
    `,
  });

  // KPI Calculations
  const renderKPIs = () => {
    if (logType === 'auth') {
      const total = items.length;
      const successCount = items.filter((i) => (i.action || '').toUpperCase().includes('SUCCESS')).length;
      const failedCount = items.filter((i) => (i.action || '').toUpperCase().includes('FAILED')).length;
      const uniqueUsers = new Set(items.map((i) => i.actorName || i.employeeName || 'Unknown')).size;

      return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL SECURITY EVENTS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {total.toLocaleString()} Events
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              SUCCESSFUL OPERATIONS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {successCount.toLocaleString()}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              FLAGGED / FAILED EVENTS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {failedCount.toLocaleString()}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              ACTIVE USER ACCOUNTS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {uniqueUsers.toLocaleString()} Users
            </Typography>
          </Paper>
        </Box>
      );
    }

    if (logType === 'inventory') {
      const total = items.length;
      const addQty = items.filter((i) => (i.quantityChanged || 0) > 0).reduce((acc, i) => acc + i.quantityChanged, 0);
      const deductQty = items.filter((i) => (i.quantityChanged || 0) < 0).reduce((acc, i) => acc + Math.abs(i.quantityChanged), 0);
      const uniqueSkus = new Set(items.map((i) => i.productSKU || i.productName)).size;

      return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL STOCK MOVEMENTS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {total.toLocaleString()} Logs
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              STOCK ADDITIONS (+QTY)
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              +{addQty.toLocaleString()} Units
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              STOCK DEDUCTIONS (-QTY)
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              -{deductQty.toLocaleString()} Units
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              AFFECTED PRODUCTS (SKUS)
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {uniqueSkus.toLocaleString()} SKUs
            </Typography>
          </Paper>
        </Box>
      );
    }

    if (logType === 'refund') {
      const total = items.length;
      const totalQty = items.reduce((acc, i) => acc + (i.quantity || 0), 0);
      const totalAmount = items.reduce((acc, i) => acc + (i.refundAmount || 0), 0);
      const uniqueOperators = new Set(items.map((i) => i.employeeName)).size;

      return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL REFUND TRANSACTIONS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {total.toLocaleString()} Refunds
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL UNITS RETURNED
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {totalQty.toLocaleString()} Units
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL REFUND AMOUNT (฿)
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              ฿{totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              OPERATORS INVOLVED
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {uniqueOperators.toLocaleString()} Operators
            </Typography>
          </Paper>
        </Box>
      );
    }

    if (logType === 'system') {
      const total = items.length;
      const modulesCount = new Set(items.map((i) => i.targetTable || 'SYSTEM')).size;
      const sensitiveCount = items.filter((i) =>
        ['PIN', 'OVERRIDE', 'DELETE', 'ADJUST', 'ROLE'].some((k) => (i.actionType || '').toUpperCase().includes(k))
      ).length;
      const uniqueOperators = new Set(items.map((i) => i.employeeName)).size;

      return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL SYSTEM OPERATIONS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {total.toLocaleString()} Logs
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              MODULES / TABLES AFFECTED
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {modulesCount.toLocaleString()} Modules
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              SENSITIVE OVERRIDES
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {sensitiveCount.toLocaleString()}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              ACTIVE OPERATORS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {uniqueOperators.toLocaleString()} Users
            </Typography>
          </Paper>
        </Box>
      );
    }

    if (logType === 'pos') {
      const total = items.length;
      const openCount = items.filter((i) => i.status === 'OPEN').length;
      const closedCount = items.filter((i) => i.status === 'CLOSED').length;
      const totalDiff = items.reduce((acc, i) => acc + (i.difference || 0), 0);

      return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 4 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              TOTAL POS SHIFTS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {total.toLocaleString()} Shifts
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              OPEN / ACTIVE SHIFTS
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {openCount.toLocaleString()}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              CLOSED / RECONCILED
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {closedCount.toLocaleString()}
            </Typography>
          </Paper>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              NET CASH DISCREPANCY
            </Typography>
            <Typography sx={{ fontSize: 24, fontWeight: 800, color: '#0f172a', mt: 0.5 }}>
              {totalDiff < 0 ? '-' : totalDiff > 0 ? '+' : ''}฿{Math.abs(totalDiff).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Typography>
          </Paper>
        </Box>
      );
    }

    return null;
  };

  // Dynamic Table Headers & Rows per Log Type
  const renderTable = () => {
    if (logType === 'auth') {
      return (
        <Table size="small" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#0f172a' }}>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>#</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>TIMESTAMP</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>ACTOR / USER</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>ACTION</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>TARGET EMAIL</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>IP ADDRESS</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>DETAILS / DEVICE</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((row, idx) => (
              <TableRow key={row.id || idx} sx={{ '&:nth-of-type(even)': { bgcolor: '#f8fafc' } }}>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{idx + 1}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{new Date(row.timestamp).toLocaleString()}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.actorName || row.employeeName || 'System'}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 800, py: 1.2, color: (row.action || '').includes('FAILED') ? '#dc2626' : '#16a34a' }}>
                  {row.action}
                </TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.targetEmail || '-'}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2, fontFamily: 'monospace' }}>{row.ipAddress || '-'}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.details || row.userAgent || '-'}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 5, color: '#64748b' }}>
                  No authentication logs found for this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      );
    }

    if (logType === 'inventory') {
      return (
        <Table size="small" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#0f172a' }}>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>#</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>TIMESTAMP</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>OPERATOR</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>PRODUCT (SKU)</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>ACTION</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>QTY CHANGE</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>NOTE / REASON</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((row, idx) => (
              <TableRow key={row.id || idx} sx={{ '&:nth-of-type(even)': { bgcolor: '#f8fafc' } }}>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{idx + 1}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{new Date(row.createdAt).toLocaleString()}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.employeeName}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>
                  {row.productName} <span style={{ color: '#64748b' }}>({row.productSKU})</span>
                </TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.actionType}</TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontSize: 11,
                    fontWeight: 800,
                    py: 1.2,
                    color: row.quantityChanged > 0 ? '#16a34a' : row.quantityChanged < 0 ? '#dc2626' : '#0f172a',
                  }}
                >
                  {row.quantityChanged > 0 ? `+${row.quantityChanged}` : row.quantityChanged}
                </TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.note || '-'}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 5, color: '#64748b' }}>
                  No inventory movement logs found for this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      );
    }

    if (logType === 'refund') {
      return (
        <Table size="small" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#0f172a' }}>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>#</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>TIMESTAMP</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>RECEIPT NO.</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>PRODUCT</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>QTY</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>REFUND (฿)</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>OPERATOR</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>APPROVED BY</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>REASON</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((row, idx) => (
              <TableRow key={row.id || idx} sx={{ '&:nth-of-type(even)': { bgcolor: '#f8fafc' } }}>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{idx + 1}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{new Date(row.createdAt).toLocaleString()}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.receiptNumber || `ORD-#${row.orderId}`}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 600, py: 1.2 }}>{row.productName}</TableCell>
                <TableCell align="right" sx={{ fontSize: 11, py: 1.2 }}>{row.quantity}</TableCell>
                <TableCell align="right" sx={{ fontSize: 11, fontWeight: 800, py: 1.2, color: '#dc2626' }}>
                  {(row.refundAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.employeeName}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.approvedByName || '-'}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.reason || '-'}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 5, color: '#64748b' }}>
                  No refund transactions found for this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      );
    }

    if (logType === 'system') {
      return (
        <Table size="small" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#0f172a' }}>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>#</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>TIMESTAMP</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>OPERATOR</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>TARGET MODULE</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>ACTION TYPE</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>RECORD ID</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>DETAILS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((row, idx) => (
              <TableRow key={row.id || idx} sx={{ '&:nth-of-type(even)': { bgcolor: '#f8fafc' } }}>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{idx + 1}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{new Date(row.createdAt).toLocaleString()}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.employeeName}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.targetTable}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 800, py: 1.2 }}>{row.actionType}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.targetRecordId ? `#${row.targetRecordId}` : '-'}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.details || '-'}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 5, color: '#64748b' }}>
                  No system action logs found for this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      );
    }

    if (logType === 'pos') {
      return (
        <Table size="small" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#0f172a' }}>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>#</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>OPENED AT</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>CLOSED AT</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>CASHIER</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>BRANCH</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>START (฿)</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>EXPECTED (฿)</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>ACTUAL (฿)</TableCell>
              <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>DIFF (฿)</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 11, py: 1.5 }}>STATUS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((row, idx) => (
              <TableRow key={row.id || idx} sx={{ '&:nth-of-type(even)': { bgcolor: '#f8fafc' } }}>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{idx + 1}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{new Date(row.startTime).toLocaleString()}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.endTime ? new Date(row.endTime).toLocaleString() : '-'}</TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.employeeName}</TableCell>
                <TableCell sx={{ fontSize: 11, py: 1.2 }}>{row.branchName}</TableCell>
                <TableCell align="right" sx={{ fontSize: 11, py: 1.2 }}>
                  {(row.startingCash || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell align="right" sx={{ fontSize: 11, py: 1.2 }}>
                  {(row.expectedCash || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell align="right" sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>
                  {(row.actualCash || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontSize: 11,
                    fontWeight: 800,
                    py: 1.2,
                    color: row.difference < 0 ? '#dc2626' : row.difference > 0 ? '#16a34a' : '#0f172a',
                  }}
                >
                  {row.difference < 0 ? '-' : row.difference > 0 ? '+' : ''}
                  {Math.abs(row.difference || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell sx={{ fontSize: 11, fontWeight: 700, py: 1.2 }}>{row.status}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 5, color: '#64748b' }}>
                  No POS shift logs found for this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      );
    }

    return null;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth classes={{ paper: 'rounded-[24px] overflow-hidden' }}>
      <DialogTitle sx={{ p: { xs: 2, sm: 3 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#0f172a', color: 'white', display: 'flex' }}>
            <PolicyIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              Executive Compliance Report Preview
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Confidential system audit document for management review
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip label="CONFIDENTIAL" size="small" sx={{ bgcolor: '#dc2626', color: 'white', fontWeight: 800, fontSize: 10 }} />
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 4, bgcolor: '#f8fafc', minHeight: 450 }}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12 }}>
            <CircularProgress size={44} />
            <Typography sx={{ mt: 2, color: '#64748b', fontWeight: 600 }}>Assembling Audit & Compliance Report...</Typography>
          </Box>
        ) : (
          <Paper
            id="printable-audit-report"
            ref={printRef}
            elevation={3}
            sx={{
              p: { xs: 3, sm: 5 },
              mx: 'auto',
              bgcolor: 'white',
              color: 'black',
              borderRadius: 2,
              fontFamily: `'Inter', 'Sarabun', sans-serif`,
              width: 'fit-content',
              minWidth: '100%',
            }}
          >
            {/* Header section */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pb: 3, borderBottom: '2px solid #0f172a', mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                {storeProfile?.imageUrl ? (
                  <img
                    src={storeProfile.imageUrl}
                    alt="Logo"
                    style={{ maxHeight: 68, maxWidth: 160, objectFit: 'contain' }}
                  />
                ) : (
                  <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f1f5f9' }}>
                    <StoreIcon sx={{ fontSize: 40, color: '#475569' }} />
                  </Box>
                )}
                <Box>
                  <Typography sx={{ fontSize: 22, fontWeight: 900, letterSpacing: 0.5, color: '#0f172a', textTransform: 'uppercase' }}>
                    {(storeProfile?.storeName || storeProfile?.name || 'THRIFT FLOW VINTAGE STORE').toUpperCase()}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#475569', mt: 0.5 }}>
                    {storeProfile?.address || 'Thailand | Thrift & Vintage Clothing Store'}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#475569', fontFamily: 'monospace' }}>
                    {storeProfile?.phone ? `Tel: ${storeProfile.phone}` : ''}
                    {storeProfile?.taxId ? `  |  Tax ID: ${storeProfile.taxId}` : ''}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                  {getTitle()}
                </Typography>
                <Typography sx={{ fontSize: 12, color: '#475569', mt: 0.5 }}>
                  Date Generated: {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </Typography>
                <Typography sx={{ fontSize: 11, color: '#dc2626', fontWeight: 800, mt: 0.5 }}>
                  Security Level: CONFIDENTIAL (EXECUTIVE)
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ mb: 4, borderColor: '#0f172a', borderWidth: 1 }} />

            {renderKPIs()}

            {renderTable()}

            {/* Signature Block */}
            <Box sx={{ mt: 6, pt: 4, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, textAlign: 'center' }}>
              <Box />
              <Box />
              <Box>
                <Divider sx={{ mb: 1, borderColor: '#475569', mx: 'auto', width: '75%' }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                  Executive / Store Owner
                </Typography>
                <Typography sx={{ fontSize: 11, color: '#64748b' }}>Approved By</Typography>
              </Box>
            </Box>
          </Paper>
        )}
      </DialogContent>

      <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: '#f8fafc', borderTop: '1px solid #e2e8f0', justifyContent: 'space-between', alignItems: 'stretch', flexWrap: 'wrap', gap: 2 }}>
        <CustomButton variant="outlined" color="error" onClick={onClose} sx={{ fontWeight: 700, borderRadius: 2, minHeight: 42, flex: { xs: 1, sm: 'none' } }}>
          Close Preview
        </CustomButton>
        <CustomButton
          variant="contained"
          color="primary"
          onClick={() => handlePrint()}
          startIcon={<PrintIcon />}
          disabled={loading || items.length === 0}
          sx={{ px: 3, fontWeight: 700, borderRadius: 2, minHeight: 42, flex: { xs: 1, sm: 'none' } }}
        >
          Print / Save PDF Report
        </CustomButton>
      </DialogActions>
    </Dialog>
  );
};
