import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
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
  CircularProgress,
  Divider,
  Alert,
  Snackbar
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PrintIcon from '@mui/icons-material/Print';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PaymentIcon from '@mui/icons-material/Payment';
import PersonIcon from '@mui/icons-material/Person';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import StoreIcon from '@mui/icons-material/Store';
import { CustomButton } from '../components';
import { salesHistoryService } from '../services/salesHistoryService';
import type { OrderDetailResponseDto } from '../services/salesHistoryService';
import ReceiptModal from './ReceiptModal';
import type { ReceiptData } from './ReceiptModal';

interface OrderDetailModalProps {
  open: boolean;
  onClose: () => void;
  orderId: number | null;
  onInitiateRefund?: (receiptNumber: string) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  open,
  onClose,
  orderId,
  onInitiateRefund,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [detail, setDetail] = useState<OrderDetailResponseDto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [printModalOpen, setPrintModalOpen] = useState<boolean>(false);
  const [slipModalOpen, setSlipModalOpen] = useState<boolean>(false);
  const [uploadingSlip, setUploadingSlip] = useState<boolean>(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  useEffect(() => {
    if (open && orderId) {
      fetchDetail(orderId);
    } else {
      setDetail(null);
      setErrorMsg('');
    }
  }, [open, orderId]);

  const fetchDetail = async (id: number) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await salesHistoryService.getOrderDetail(id);
      if (res.result && res.result.value === 'F') {
        setErrorMsg(res.result.message || 'Failed to load order detail.');
      } else if (res.data) {
        setDetail(res.data);
      } else {
        setErrorMsg('Order detail not found.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.data || err.response?.data?.message || err.message || 'Error fetching order detail.';
      setErrorMsg(typeof msg === 'string' ? msg : 'Access Denied or Order not found.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusChip = (status: string) => {
    const s = (status || '').toUpperCase();
    if (s === 'COMPLETED') return <Chip label="COMPLETED" color="success" size="medium" sx={{ fontWeight: 800, borderRadius: 2, px: 1, boxShadow: '0 2px 6px rgba(16, 185, 129, 0.2)' }} />;
    if (s === 'REFUNDED') return <Chip label="REFUNDED" color="secondary" size="medium" sx={{ fontWeight: 800, borderRadius: 2, px: 1, boxShadow: '0 2px 6px rgba(168, 85, 247, 0.2)' }} />;
    if (s === 'PARTIAL_REFUNDED') return <Chip label="PARTIAL REFUNDED" color="warning" size="medium" sx={{ fontWeight: 800, borderRadius: 2, px: 1, boxShadow: '0 2px 6px rgba(239, 68, 68, 0.2)' }} />;
    return <Chip label={s || 'UNKNOWN'} size="medium" sx={{ fontWeight: 800, borderRadius: 2, px: 1 }} />;
  };

  const handlePrint = () => {
    if (!detail) return;
    setPrintModalOpen(true);
  };

  const handleRefundClick = () => {
    if (!detail || !onInitiateRefund) return;
    onInitiateRefund(detail.receiptNumber);
    onClose();
  };

  const handleUploadSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !orderId) return;
    const file = e.target.files[0];
    setUploadingSlip(true);
    try {
      await salesHistoryService.uploadSlip(orderId, file);
      await fetchDetail(orderId);
      setSnackbar({ open: true, message: 'Slip photo uploaded successfully!', severity: 'success' });
    } catch (err: any) {
      console.error('Failed to upload slip:', err);
      setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to upload slip photo. Endpoint might not be active yet.', severity: 'error' });
    } finally {
      setUploadingSlip(false);
    }
  };

  const receiptDataForPrint: ReceiptData | null = detail
    ? {
      orderId: detail.orderId,
      receiptNumber: detail.receiptNumber,
      totalAmount: detail.totalAmount,
      discountAmount: detail.discountAmount,
      netAmount: detail.netAmount,
      paymentMethod: detail.paymentMethod,
      createdAt: detail.createdAt,
      branchName: detail.branchName,
      itemCount: detail.items.reduce((sum, item) => sum + item.quantity, 0),
      items: detail.items.map((i) => ({
        name: i.name,
        sku: i.sku,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        subTotal: i.subTotal,
        product: { name: i.name, sellingPrice: i.unitPrice },
      })),
    }
    : null;

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' } }}>
        <DialogTitle sx={{ p: { xs: 2.5, md: 3.5 }, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Box sx={{ width: 52, height: 52, borderRadius: '16px', bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 8px 16px rgba(16, 185, 129, 0.25)' }}>
              <ReceiptLongIcon sx={{ fontSize: 30 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900, color: 'text.primary', lineHeight: 1.2, fontSize: { xs: '1.1rem', md: '1.25rem' } }}>
                Order Details
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700, fontFamily: 'monospace', mt: 0.5 }}>
                {detail ? `#${detail.receiptNumber}` : 'Loading order...'}
              </Typography>
            </Box>
          </Box>
          {detail && getStatusChip(detail.status)}
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 2.5, md: 3.5 }, overflowY: 'auto', maxHeight: '70vh' }}>
          {loading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justify: 'center', py: 10, gap: 2 }}>
              <CircularProgress size={44} thickness={4} />
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>Fetching transaction records...</Typography>
            </Box>
          ) : errorMsg ? (
            <Alert severity="error" sx={{ my: 2, borderRadius: 3, fontWeight: 700 }}>{errorMsg}</Alert>
          ) : detail ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>

              {/* 5 Premium Mini Summary Cards */}
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 2 }}>
                <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <CalendarTodayIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>Date & Time</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {new Date(detail.createdAt).toLocaleString('en-GB')}
                  </Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <StoreIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>Branch (Shift)</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {detail.branchName || 'Unknown'} {detail.posShiftId ? `(Shift #${detail.posShiftId})` : ''}
                  </Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <PaymentIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>Payment Method</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Chip label={detail.paymentMethod} size="small" sx={{ fontWeight: 800, bgcolor: 'primary.50', color: 'primary.700', border: '1px solid', borderColor: 'primary.200' }} />
                  </Box>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <PersonIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>Seller (Employee)</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {detail.employeeName}
                  </Typography>
                </Paper>

                <Paper elevation={0} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', gap: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <LocalOfferIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                    <Typography variant="caption" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}>Promotion / Note</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: detail.promotionName || detail.isSpecialPrice ? 'primary.main' : 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {detail.promotionName || (detail.isSpecialPrice ? 'Special Price' : 'None')}
                  </Typography>
                </Paper>
              </Box>

              {/* Missing Payment Slip Banner */}
              {detail.paymentMethod === 'TRANSFER' && !detail.paymentSlipUrl && (
                <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                    <Box sx={{ p: 1.5, bgcolor: '#FDE68A', borderRadius: 2, fontSize: '1.25rem' }}>
                      ⚠️
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#92400E', fontWeight: 800 }}>
                        Pending Payment Slip
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#B45309', fontWeight: 600 }}>
                        This order was recorded without a payment slip attachment. You can upload the transfer slip now.
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ flexShrink: 0 }}>
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id={`upload-slip-file-${detail.orderId}`}
                      type="file"
                      onChange={handleUploadSlip}
                      disabled={uploadingSlip}
                    />
                    <label htmlFor={`upload-slip-file-${detail.orderId}`}>
                      <Box
                        component="span"
                        sx={{ cursor: uploadingSlip ? 'not-allowed' : 'pointer', px: 2.5, py: 1, bgcolor: '#D97706', '&:hover': { bgcolor: '#B45309' }, color: '#fff', fontWeight: 700, borderRadius: 2, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: 1, boxShadow: '0 2px 6px rgba(217, 119, 6, 0.3)', transition: 'all 0.2s', opacity: uploadingSlip ? 0.7 : 1 }}
                      >
                        {uploadingSlip ? 'Uploading...' : '📁 Upload Slip ↗'}
                      </Box>
                    </label>
                  </Box>
                </Paper>
              )}

              {/* Payment Slip Banner if present */}
              {detail.paymentSlipUrl && (
                <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1.5, bgcolor: '#DBEAFE', borderRadius: 2, fontSize: '1.25rem' }}>
                      📎
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#1E3A8A', fontWeight: 800 }}>
                        Payment Slip Verified
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#3B82F6', fontWeight: 600 }}>
                        QR Code or Bank Transfer slip image attached to this record
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id={`replace-slip-file-${detail.orderId}`}
                      type="file"
                      onChange={handleUploadSlip}
                      disabled={uploadingSlip}
                    />
                    <label htmlFor={`replace-slip-file-${detail.orderId}`}>
                      <Box
                        component="span"
                        sx={{ cursor: uploadingSlip ? 'not-allowed' : 'pointer', px: 2, py: 1, bgcolor: 'rgba(59, 130, 246, 0.1)', '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.2)' }, color: '#2563EB', fontWeight: 700, borderRadius: 2, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', transition: 'all 0.2s' }}
                      >
                        {uploadingSlip ? 'Updating...' : '🔄 Replace Slip'}
                      </Box>
                    </label>

                    <Box
                      onClick={() => setSlipModalOpen(true)}
                      sx={{ cursor: 'pointer', px: 2.5, py: 1, bgcolor: '#2563EB', '&:hover': { bgcolor: '#1D4ED8' }, color: '#fff', fontWeight: 700, borderRadius: 2, fontSize: '0.85rem', display: 'inline-block', boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)', transition: 'all 0.2s' }}
                    >
                      View Slip Image ↗
                    </Box>
                  </Box>
                </Paper>
              )}

              {/* Order Items Table Card */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                    🛍️ Order Items
                  </Typography>
                  <Chip label={`${detail.items.length} item${detail.items.length > 1 ? 's' : ''}`} size="small" sx={{ fontWeight: 800, bgcolor: 'grey.100', color: 'text.secondary' }} />
                </Box>
                <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: 'grey.100' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800, py: 1.8, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 0.5 }}>Product Name</TableCell>
                        <TableCell sx={{ fontWeight: 800, py: 1.8, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 0.5 }}>SKU</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, py: 1.8, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 0.5 }}>Qty</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, py: 1.8, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 0.5 }}>Unit Price</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, py: 1.8, color: 'text.secondary', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: 0.5 }}>Subtotal</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {detail.items.map((item, idx) => (
                        <TableRow key={idx} sx={{ '&:hover': { bgcolor: 'grey.50' }, transition: 'background-color 0.2s' }}>
                          <TableCell sx={{ fontWeight: 700, py: 1.8, color: 'text.primary', fontSize: '0.9rem' }}>{item.name}</TableCell>
                          <TableCell sx={{ py: 1.8 }}>
                            <Chip label={item.sku} size="small" variant="outlined" sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem', height: 24, bgcolor: 'grey.50', border: '1px solid', borderColor: 'grey.300' }} />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, py: 1.8, fontSize: '0.9rem' }}>{item.quantity}</TableCell>
                          <TableCell align="right" sx={{ color: 'text.secondary', py: 1.8, fontWeight: 600 }}>฿{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, py: 1.8, color: 'text.primary', fontSize: '0.95rem' }}>฿{item.subTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              {/* Totals Summary Box */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Paper elevation={0} sx={{ w: '100%', maxWidth: 360, width: '100%', p: 3, bgcolor: 'grey.50', borderRadius: 3, border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1.5, boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', color: 'text.secondary' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>Total Amount:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      ฿{detail.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                  {detail.discountAmount > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', color: 'error.main' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>Discount:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        -฿{detail.discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                    </Box>
                  )}
                  <Divider sx={{ my: 0.5 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900, color: 'text.primary' }}>Net Amount:</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, color: 'primary.main' }}>
                      ฿{detail.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                </Paper>
              </Box>

              {/* Refund History Section if exists */}
              {detail.refundHistory && detail.refundHistory.length > 0 && (
                <Paper elevation={0} sx={{ p: 3, bgcolor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 3 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#92400E', mb: 2, display: 'flex', alignItems: 'center', gap: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    ⚠️ Refund History ({detail.refundHistory.length} record{detail.refundHistory.length > 1 ? 's' : ''})
                  </Typography>
                  <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #FCD34D', borderRadius: 2, overflow: 'hidden', boxShadow: '0 2px 8px rgba(146, 64, 14, 0.05)' }}>
                    <Table size="small">
                      <TableHead sx={{ bgcolor: '#FEF3C7' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Refund ID</TableCell>
                          <TableCell sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Product Name</TableCell>
                          <TableCell sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Approve By</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Refunded Qty</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Refund Amount</TableCell>
                          <TableCell sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Reason</TableCell>
                          <TableCell sx={{ fontWeight: 800, py: 1.5, color: '#78350F' }}>Date</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody sx={{ bgcolor: '#fff' }}>
                        {detail.refundHistory.map((ref, idx) => (
                          <TableRow key={idx} sx={{ '&:hover': { bgcolor: '#FFFBEB' } }}>
                            <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800, color: '#92400E', py: 1.5 }}>#{ref.refundId}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', py: 1.5 }}>{ref.productId}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', py: 1.5 }}>{ref.approvedByName}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 800, color: '#92400E', py: 1.5 }}>{ref.refundedQuantity}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 800, color: 'error.main', py: 1.5 }}>฿{ref.refundAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                            <TableCell sx={{ color: 'text.secondary', fontWeight: 600, py: 1.5 }}>{ref.reason || '-'}</TableCell>
                            <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary', py: 1.5 }}>{new Date(ref.createdAt).toLocaleDateString('en-GB')}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}
            </Box>
          ) : null}
        </DialogContent>

        <DialogActions sx={{ p: { xs: 2.5, md: 3 }, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2, justifyContent: 'space-between', alignItems: 'stretch', '& > *': { m: '0 !important' }, '& > :not(:first-of-type)': { m: '0 !important' } }}>
          <CustomButton variant="outlined" color="error" onClick={onClose} sx={{ width: { xs: '100%', sm: 'auto' }, px: 6, py: 1.2, fontWeight: 700, m: '0 !important' }}>
            CANCEL
          </CustomButton>
          {detail && (
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, width: { xs: '100%', sm: 'auto' }, '& > *': { m: '0 !important', width: { xs: '100%', sm: 'auto' } } }}>
              <CustomButton
                variant="outlined"
                color="primary"
                onClick={handlePrint}
                startIcon={<PrintIcon />}
                sx={{ width: { xs: '100%', sm: 'auto' }, px: 4, py: 1.2, fontWeight: 700, m: '0 !important' }}
                className="shadow-sm hover:shadow"
              >
                Re-print Receipt
              </CustomButton>
              {detail.status !== 'CANCELLED' && onInitiateRefund && (
                <CustomButton
                  variant="contained"
                  color="warning"
                  onClick={handleRefundClick}
                  startIcon={<KeyboardReturnIcon />}
                  sx={{ width: { xs: '100%', sm: 'auto' }, px: 4, py: 1.2, fontWeight: 700, m: '0 !important' }}
                  className="shadow hover:shadow-md bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Refund Order
                </CustomButton>
              )}
            </Box>
          )}
        </DialogActions>
      </Dialog>

      {/* Receipt Modal for Re-print */}
      <ReceiptModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        receipt={receiptDataForPrint}
      />

      {/* Slip Image Preview Modal */}
      <Dialog
        open={slipModalOpen}
        onClose={() => setSlipModalOpen(false)}
        maxWidth="sm"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)' } }}
      >
        <DialogTitle sx={{ p: 3, bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D4ED8', fontSize: '1.2rem' }}>
              📎
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                Payment Slip Verification
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, fontFamily: 'monospace' }}>
                {detail ? `#${detail.receiptNumber}` : ''}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3, bgcolor: '#0f172a', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320, maxHeight: '65vh' }}>
          {detail?.paymentSlipUrl ? (
            <img
              src={detail.paymentSlipUrl}
              alt="Payment Slip"
              style={{
                maxWidth: '100%',
                maxHeight: '60vh',
                objectFit: 'contain',
                borderRadius: '12px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            />
          ) : (
            <Typography variant="body2" sx={{ color: 'grey.400' }}>No slip image available.</Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2, justifyContent: 'space-between', alignItems: 'stretch', '& > *': { m: '0 !important' }, '& > :not(:first-of-type)': { m: '0 !important' } }}>
          <CustomButton variant="outlined" color="error" onClick={() => setSlipModalOpen(false)} sx={{ width: { xs: '100%', sm: 'auto' }, px: 6, py: 1.2, fontWeight: 700, m: '0 !important' }}>
            CANCEL
          </CustomButton>
          {detail?.paymentSlipUrl && (
            <a
              href={detail.paymentSlipUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', display: 'block', width: '100%', margin: '0 !important' }}
              className="sm:w-auto"
            >
              <CustomButton variant="contained" color="primary" sx={{ width: { xs: '100%', sm: 'auto' }, px: 5, py: 1.2, fontWeight: 700, m: '0 !important' }} className="shadow-sm">
                Open Original in New Tab
              </CustomButton>
            </a>
          )}
        </DialogActions>
      </Dialog>

      {/* Bottom-Right Snackbar */}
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
    </>
  );
};
