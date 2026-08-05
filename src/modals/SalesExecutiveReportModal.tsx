import React, { useRef, useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Paper,
  CircularProgress,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Divider,
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import AssessmentIcon from '@mui/icons-material/Assessment';
import StoreIcon from '@mui/icons-material/Store';
import { useReactToPrint } from 'react-to-print';
import { CustomButton } from '../components';
import { salesHistoryService } from '../services/salesHistoryService';
import type { OrderSummaryDto, SalesHistoryQueryDto, OrderDetailResponseDto } from '../services/salesHistoryService';
import { storeService } from '../services/storeService';
import type { StoreProfileResponse } from '../types/store';

interface SalesExecutiveReportModalProps {
  open: boolean;
  onClose: () => void;
  query: SalesHistoryQueryDto;
}

export const SalesExecutiveReportModal: React.FC<SalesExecutiveReportModalProps> = ({
  open,
  onClose,
  query,
}) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [reportMode, setReportMode] = useState<'summary' | 'detailed'>('summary');
  const [loading, setLoading] = useState<boolean>(false);
  const [orders, setOrders] = useState<OrderSummaryDto[]>([]);
  const [detailedOrders, setDetailedOrders] = useState<Record<number, OrderDetailResponseDto>>({});
  const [storeProfile, setStoreProfile] = useState<StoreProfileResponse | null>(null);

  useEffect(() => {
    if (open) {
      storeService.getStoreProfile()
        .then((res) => {
          if (res?.data) setStoreProfile(res.data);
        })
        .catch(() => { });

      const fetchAllOrders = async () => {
        setLoading(true);
        try {
          const res = await salesHistoryService.getSalesHistory({
            ...query,
            page: 1,
            pageSize: 500,
          });
          const fetchedOrders = res.data?.items || [];
          setOrders(fetchedOrders);

          if (reportMode === 'detailed') {
            await fetchDetailsForOrders(fetchedOrders);
          }
        } catch (err) {
          console.error('Failed to load report data:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchAllOrders();
    }
  }, [open, query]);

  const fetchDetailsForOrders = async (orderList: OrderSummaryDto[]) => {
    setLoading(true);
    try {
      const detailsMap: Record<number, OrderDetailResponseDto> = {};
      const batch = orderList.slice(0, 100);
      await Promise.all(
        batch.map(async (o) => {
          try {
            const res = await salesHistoryService.getOrderDetail(o.orderId);
            if (res.data) {
              detailsMap[o.orderId] = res.data;
            }
          } catch (e) {
            // ignore item fail
          }
        })
      );
      setDetailedOrders(detailsMap);
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = async (_: React.MouseEvent<HTMLElement>, newMode: 'summary' | 'detailed' | null) => {
    if (newMode && newMode !== reportMode) {
      setReportMode(newMode);
      if (newMode === 'detailed' && Object.keys(detailedOrders).length === 0) {
        await fetchDetailsForOrders(orders);
      }
    }
  };

  const handlePrint = useReactToPrint({
    contentRef: reportRef,
    documentTitle: `ThriftFlow_Executive_Report_${new Date().toISOString().slice(0, 10)}`,
    pageStyle: `
      @page {
        size: A4 portrait;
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
        #printable-executive-report {
          width: 100% !important;
          box-shadow: none !important;
          border: none !important;
          background: white !important;
        }
        #printable-executive-report .kpi-grid {
          display: grid !important;
          grid-template-columns: repeat(2, 1fr) !important;
          gap: 10px !important;
          margin: 12px 0 !important;
        }
        #printable-executive-report .kpi-grid > div {
          padding: 10px 14px !important;
        }
        #printable-executive-report table {
          width: 100% !important;
          max-width: 100% !important;
        }
        #printable-executive-report th,
        #printable-executive-report td {
          padding: 4px 4px !important;
          font-size: 9px !important;
          word-break: break-word !important;
          overflow-wrap: break-word !important;
        }
      }
    `,
  });

  const totalOrders = orders.length;
  const cashSales = orders
    .filter((o) => (o.paymentMethod || '').toUpperCase() === 'CASH' && (o.status || '').toUpperCase() !== 'REFUNDED')
    .reduce((sum, o) => sum + o.netAmount, 0);
  const transferSales = orders
    .filter((o) => (o.paymentMethod || '').toUpperCase() === 'TRANSFER' && (o.status || '').toUpperCase() !== 'REFUNDED')
    .reduce((sum, o) => sum + o.netAmount, 0);
  const netRevenue = orders
    .filter((o) => (o.status || '').toUpperCase() !== 'REFUNDED')
    .reduce((sum, o) => sum + o.netAmount, 0);

  const cashPct = netRevenue > 0 ? ((cashSales / netRevenue) * 100).toFixed(1) : '0.0';
  const transferPct = netRevenue > 0 ? ((transferSales / netRevenue) * 100).toFixed(1) : '0.0';
  const aov = totalOrders > 0 ? (netRevenue / totalOrders).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';

  const formatDateTime = (dtStr: string) => {
    if (!dtStr) return '-';
    const d = new Date(dtStr);
    return d.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      classes={{ paper: 'rounded-[24px] overflow-hidden' }}
    >
      <DialogTitle sx={{ p: { xs: 2, sm: 3 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <AssessmentIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              Executive Sales & Accounting Report
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Ready for executive review, internal accounting & Revenue Department tax records
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, w: { xs: '100%', sm: 'auto' } }}>
          <ToggleButtonGroup
            value={reportMode}
            exclusive
            onChange={handleModeChange}
            size="small"
            fullWidth
            sx={{ bgcolor: 'white', borderRadius: 2 }}
          >
            <ToggleButton value="summary" sx={{ px: 2, py: 0.75, fontWeight: 700, textTransform: 'none' }}>
              📊 Summary Report
            </ToggleButton>
            <ToggleButton value="detailed" sx={{ px: 2, py: 0.75, fontWeight: 700, textTransform: 'none' }}>
              📋 Detailed Itemized
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 4, bgcolor: '#f1f5f9', maxHeight: '72vh', overflowY: 'auto' }}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12 }}>
            <CircularProgress size={44} />
            <Typography sx={{ mt: 2, fontWeight: 600, color: '#475569' }}>
              Preparing Executive Report Data...
            </Typography>
          </Box>
        ) : (
          <Paper
            id="printable-executive-report"
            ref={reportRef}
            elevation={3}
            sx={{
              p: { xs: 3, sm: 5 },
              bgcolor: 'white',
              borderRadius: 3,
              mx: 'auto',
              width: 'fit-content',
              minWidth: '100%',
              color: '#0f172a',
            }}
          >
            {/* Header / Brand Block */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pb: 3, borderBottom: '2px solid #0f172a' }}>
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
                    {storeProfile?.storeName || 'THRIFT FLOW VINTAGE STORE'}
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
                <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#0f172a', textTransform: 'uppercase' }}>
                  {reportMode === 'summary' ? 'SALES SUMMARY REPORT' : 'ITEMIZED SALES REPORT'}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: '#64748b', mt: 0.5 }}>
                  Period: {query.startDate ? query.startDate : 'Start'} to {query.endDate ? query.endDate : 'Present'}
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: '#94a3b8' }}>
                  Generated: {new Date().toLocaleString('en-GB')}
                </Typography>
              </Box>
            </Box>

            {/* KPI Highlight Cards */}
            <Box className="kpi-grid" sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 2, my: 3 }}>
              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Total Orders
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  {totalOrders} <span style={{ fontSize: 13, fontWeight: 600 }}>Orders</span>
                </Typography>
              </Box>

              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Cash Sales ({cashPct}%)
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  ฿{cashSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </Box>

              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Transfer Sales ({transferPct}%)
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  ฿{transferSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </Box>

              <Box sx={{ p: 2, borderRadius: 2, border: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Net Revenue (AOV: ฿{aov})
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  ฿{netRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </Box>
            </Box>

            {/* Mode Banner Indicator */}
            <Box
              sx={{
                mt: 3,
                mb: 1.5,
                p: 1.5,
                borderRadius: 2,
                bgcolor: reportMode === 'summary' ? '#f8fafc' : '#fefce8',
                border: '1px solid',
                borderColor: reportMode === 'summary' ? '#cbd5e1' : '#fde047',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: reportMode === 'summary' ? '#334155' : '#854d0e' }}>
                {reportMode === 'summary'
                  ? '📊 SUMMARY REPORT VIEW — 1 Consolidated Row per Transaction (Best for Accounting & Revenue Filing)'
                  : '📋 ITEMIZED AUDIT VIEW — Expanding All Products Sold Inside Each Transaction (Best for Stock & Audit)'}
              </Typography>
              <Chip
                label={reportMode === 'summary' ? 'SUMMARY MODE' : 'DETAILED ITEMIZED MODE'}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: 10,
                  bgcolor: reportMode === 'summary' ? '#0f172a' : '#854d0e',
                  color: 'white',
                }}
              />
            </Box>

            {/* Executive Data Table */}
            <Box sx={{ mt: 1 }}>
              <Table size="small" sx={{ width: '100%', borderCollapse: 'collapse', '& th, & td': { borderColor: '#e2e8f0', py: 1.2 } }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#0f172a' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>#</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Date / Time</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Receipt #</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Branch</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Cashier</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Payment</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Status</TableCell>
                    <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 12 }}>Net Amount (THB)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#64748b' }}>
                        No transactions found for the selected filter period.
                      </TableCell>
                    </TableRow>
                  ) : (
                    orders.map((order, idx) => {
                      const stUpper = (order.status || '').toUpperCase();
                      const isRefunded = stUpper === 'REFUNDED';
                      const isPartial = stUpper === 'PARTIAL_REFUNDED' || stUpper === 'PARTIAL REFUNDED';
                      const details = detailedOrders[order.orderId];
                      return (
                        <React.Fragment key={order.orderId}>
                          <TableRow
                            sx={{
                              bgcolor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                              '&:hover': { bgcolor: '#f1f5f9' },
                            }}
                          >
                            <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>{idx + 1}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: '#334155' }}>{formatDateTime(order.createdAt)}</TableCell>
                            <TableCell sx={{ fontWeight: 700, fontSize: 12, fontFamily: 'monospace' }}>{order.receiptNumber}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: '#475569' }}>{order.branchName || '-'}</TableCell>
                            <TableCell sx={{ fontSize: 12, color: '#475569' }}>{order.employeeName || '-'}</TableCell>
                            <TableCell sx={{ fontSize: 12 }}>
                              <Chip
                                label={order.paymentMethod || 'CASH'}
                                size="small"
                                sx={{
                                  height: 22,
                                  fontSize: 10,
                                  fontWeight: 700,
                                  bgcolor: (order.paymentMethod || '').toUpperCase() === 'TRANSFER' ? '#e0e7ff' : '#d1fae5',
                                  color: (order.paymentMethod || '').toUpperCase() === 'TRANSFER' ? '#3730a3' : '#065f46',
                                }}
                              />
                            </TableCell>
                            <TableCell sx={{ fontSize: 12 }}>
                              <Typography
                                sx={{
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  color: isRefunded ? '#dc2626' : isPartial ? '#ca8a04' : '#16a34a',
                                }}
                              >
                                {order.status || 'COMPLETED'}
                              </Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 800, fontSize: 12.5, color: isRefunded ? '#dc2626' : '#0f172a' }}>
                              {isRefunded ? '-' : ''}฿{order.netAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </TableCell>
                          </TableRow>

                          {reportMode === 'detailed' && (
                            details && details.items ? (
                              details.items.map((item, iIdx) => (
                                <TableRow key={`${order.orderId}-item-${iIdx}`} sx={{ bgcolor: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
                                  <TableCell />
                                  <TableCell colSpan={5} sx={{ pl: 4, py: 1, fontSize: 11.5, color: '#78350f' }}>
                                    ↳ 📦 <strong style={{ color: '#451a03' }}>{item.name}</strong> <span style={{ fontFamily: 'monospace', color: '#92400e' }}>(SKU: {item.sku || '-'})</span> — <strong>{item.quantity}</strong> pcs @ ฿{item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                  </TableCell>
                                  <TableCell align="right" colSpan={2} sx={{ py: 1, fontSize: 11.5, color: '#78350f', fontWeight: 700 }}>
                                    ฿{item.subTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow sx={{ bgcolor: '#fffbeb' }}>
                                <TableCell />
                                <TableCell colSpan={7} sx={{ pl: 4, py: 0.75, fontSize: 11, color: '#92400e', fontStyle: 'italic' }}>
                                  ↳ ⏳ Loading itemized breakdown...
                                </TableCell>
                              </TableRow>
                            )
                          )}
                        </React.Fragment>
                      );
                    })
                  )}

                  {/* Grand Total Footer Row */}
                  <TableRow sx={{ bgcolor: '#0f172a' }}>
                    <TableCell colSpan={7} align="right" sx={{ color: 'white', fontWeight: 900, fontSize: 13, textTransform: 'uppercase' }}>
                      Grand Total Net Revenue:
                    </TableCell>
                    <TableCell align="right" sx={{ color: '#ffffffff', fontWeight: 900, fontSize: 14 }}>
                      ฿{netRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>

            {/* Signature Block & Footer */}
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

            <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ fontSize: 10.5, color: '#94a3b8' }}>
                {storeProfile?.receiptFooter || 'Thank you for your business. Valid for internal accounting and tax filing record.'}
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: '#94a3b8', fontWeight: 600 }}>
                THRIFT FLOW POS SYSTEM
              </Typography>
            </Box>
          </Paper>
        )}
      </DialogContent>

      <DialogActions sx={{ p: { xs: 2, sm: 3 }, bgcolor: '#f8fafc', borderTop: '1px solid #e2e8f0', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <CustomButton onClick={onClose} variant="outlined" color="error" sx={{ fontWeight: 700, borderRadius: 2, minHeight: 42, flex: { xs: 1, sm: 'none' } }}>
          Close Preview
        </CustomButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="caption" sx={{ color: '#64748b', display: { xs: 'none', md: 'block' } }}>
            💡 Tip: You can save as PDF directly from your browser's Print dialog.
          </Typography>
          <CustomButton
            onClick={() => handlePrint()}
            variant="contained"
            color="primary"
            startIcon={<PrintIcon />}
            disabled={loading}
            sx={{ px: 3, fontWeight: 700, borderRadius: 2, minHeight: 42, flex: { xs: 1, sm: 'none' } }}
          >
            Print / Save PDF Report
          </CustomButton>
        </Box>
      </DialogActions>
    </Dialog>
  );
};
