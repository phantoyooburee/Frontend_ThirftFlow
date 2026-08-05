import { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Dialog, DialogContent, Typography, Box, Divider } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { CustomButton } from '../components';
import { storeService } from '../services/storeService';
import type { StoreProfileResponse } from '../types/store';
import { useAppSelector } from '../store/hooks';

export interface ReceiptData {
  orderId: number;
  receiptNumber: string;
  totalAmount: number;
  discountAmount: number;
  netAmount: number;
  paymentMethod: string;
  cashReceived?: number | null;
  changeDue?: number | null;
  paymentSlipUrl?: string | null;
  createdAt: string;
  itemCount: number;
  items?: any[];
  branchName?: string;
}

interface ReceiptModalProps {
  open: boolean;
  onClose: () => void;
  receipt: ReceiptData | null;
}

export default function ReceiptModal({ open, onClose, receipt }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const { currentBranchId, activeShift } = useAppSelector(state => state.pos);
  const [storeProfile, setStoreProfile] = useState<StoreProfileResponse | null>(null);
  const [branchName, setBranchName] = useState<string>('');

  useEffect(() => {
    if (open) {
      storeService.getStoreProfile()
        .then((res) => {
          if (res?.data) setStoreProfile(res.data);
        })
        .catch((err) => console.error('Failed to fetch store profile:', err));

      if (receipt?.branchName) {
        setBranchName(receipt.branchName);
      } else {
        const branchId = currentBranchId || activeShift?.branchId;
        if (branchId) {
          storeService.getAllBranches()
            .then((res) => {
              const branch = res?.data?.find(b => b.id === branchId);
              if (branch) setBranchName(branch.branchName);
            })
            .catch(() => { });
        }
      }
    }
  }, [open, receipt, currentBranchId, activeShift]);

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: `Receipt-${receipt?.receiptNumber || 'POS'}`,
    pageStyle: `
      @page {
        size: 80mm auto;
        margin: 4mm;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          background: white;
        }
        #printable-receipt-box {
          box-shadow: none !important;
          border: none !important;
          border-radius: 0 !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          background: white !important;
          color: black !important;
        }
      }
    `,
  });

  if (!receipt) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth classes={{ paper: 'rounded-[24px] overflow-hidden' }}>
      <DialogContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

        {/* Success Icon */}
        <Box sx={{ width: 80, height: 80, borderRadius: '50%', bgcolor: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2, border: '4px solid', borderColor: '#dcfce7' }}>
          <CheckCircleIcon color="success" sx={{ fontSize: 48 }} />
        </Box>

        {/* Header Titles */}
        <Typography variant="h5" sx={{ fontWeight: 900, color: 'text.primary', mb: 0.5 }}>
          Payment Successful
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'medium', mb: 4, letterSpacing: 0.5 }}>
          Receipt: {receipt.receiptNumber}
        </Typography>

        {/* Receipt Box */}
        <Box id="printable-receipt-box" ref={receiptRef} sx={{ width: '100%', bgcolor: 'grey.50', borderRadius: 4, border: '1px dashed', borderColor: 'grey.300', p: 3, mb: 4 }}>
          {/* Thermal Receipt Header */}
          <Box sx={{ mb: 2, textAlign: 'center' }}>
            {storeProfile?.imageUrl && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                <img
                  src={storeProfile.imageUrl}
                  alt={storeProfile?.storeName || 'Store Logo'}
                  style={{ maxHeight: 54, maxWidth: 150, objectFit: 'contain' }}
                />
              </Box>
            )}
            <Typography sx={{ fontWeight: 900, fontSize: '18px', letterSpacing: 1, color: 'text.primary', textTransform: 'uppercase' }}>
              {storeProfile?.storeName || 'THRIFT FLOW'}
            </Typography>
            {branchName && (
              <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, whiteSpace: 'pre-line' }}>
                Branch: {branchName}
              </Typography>
            )}
            <Typography sx={{ fontSize: '11.5px', color: 'text.secondary', mb: 0.25 }}>
              {storeProfile?.address || 'Thrift & Vintage Clothing Store'}
              {storeProfile?.phone ? ` | Tel: ${storeProfile.phone}` : ''}
            </Typography>
            {storeProfile?.taxId && (
              <Typography sx={{ fontSize: '11px', color: 'text.secondary', fontFamily: 'monospace', mb: 0.5 }}>
                Tax ID: {storeProfile.taxId}
              </Typography>
            )}
            <Typography sx={{ fontSize: '11px', color: 'text.secondary', fontFamily: 'monospace' }}>
              RCPT: {receipt.receiptNumber}
            </Typography>
            <Typography sx={{ fontSize: '11px', color: 'text.secondary', fontFamily: 'monospace' }}>
              {new Date(receipt.createdAt || Date.now()).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Box>
          <Divider sx={{ my: 1.5, borderStyle: 'dashed', borderColor: 'grey.400' }} />

          {/* Items List */}
          <Box sx={{ mb: 2 }}>
            {receipt.items && receipt.items.length > 0 ? (
              receipt.items.map((item: any, index: number) => (
                <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'medium' }}>
                    {item.name || item.product?.name || 'Unknown Item'} {item.quantity > 1 ? `x${item.quantity}` : ''}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                    ฿{(item.subTotal != null ? item.subTotal : (item.product?.sellingPrice * item.quantity || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
              ))
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Items ({receipt.itemCount})</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary' }}>฿{receipt.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>
              </Box>
            )}
          </Box>

          <Divider sx={{ my: 2, borderStyle: 'dashed', borderColor: 'grey.300' }} />

          {receipt.discountAmount > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Discount</Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'error.main' }}>-฿{receipt.discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>
            </Box>
          )}

          {/* Payment Method Row */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Payment Method</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {receipt.paymentMethod === 'TRANSFER'}
              <Typography variant="body2" sx={{ fontWeight: 'bold', color: receipt.paymentMethod === 'TRANSFER' ? '#070707ff' : 'text.primary' }}>
                {receipt.paymentMethod}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 2, borderStyle: 'dashed', borderColor: 'grey.300' }} />

          {/* Net Total */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: receipt.paymentMethod === 'CASH' ? 1.5 : 0 }}>
            <Typography variant="subtitle1" sx={{ color: 'text.primary', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1 }}>Net Total</Typography>
            <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main' }}>฿{receipt.netAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>
          </Box>

          {/* CASH: Cash Received + Change Due */}
          {receipt.paymentMethod === 'CASH' && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 0.5 }}>
              {receipt.cashReceived != null && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Cash Received</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                    ฿{Number(receipt.cashReceived).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
              )}
              {receipt.changeDue != null && (
                <Box
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}> Change Due</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 900, color: '#df0b0bff' }}>
                    ฿{Number(receipt.changeDue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* TRANSFER: paid via QR note */}
          {receipt.paymentMethod === 'TRANSFER' && (
            <Box
              sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1,
                mt: 0.5, px: 2, py: 1, borderRadius: 2,
                bgcolor: '#efffefff', border: '1px solid #c2febfff',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main', fontSize: '12px' }}>
                Transfer complete
              </Typography>
            </Box>
          )}

          <Divider sx={{ my: 1.5, borderStyle: 'dashed', borderColor: 'grey.400' }} />
          {/* Thermal Receipt Footer */}
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 'bold', color: 'text.secondary', whiteSpace: 'pre-line' }}>
              {storeProfile?.receiptFooter || 'Thank you for shopping!\nNo refunds or exchanges on thrift items.'}
            </Typography>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: 2, width: '100%' }} className="no-print">
          <CustomButton
            fullWidth
            variant="outlined"
            color="primary"
            onClick={() => handlePrint()}
            sx={{ py: 1.5, borderRadius: 3, fontWeight: 'bold', fontSize: '16px' }}
          >
            PRINT
          </CustomButton>
          <CustomButton
            fullWidth
            variant="contained"
            color="primary"
            onClick={onClose}
            sx={{ py: 1.5, borderRadius: 3, fontWeight: 'bold', fontSize: '16px', boxShadow: '0 4px 14px 0 rgba(17, 66, 50, 0.2)' }}
          >
            DONE
          </CustomButton>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
