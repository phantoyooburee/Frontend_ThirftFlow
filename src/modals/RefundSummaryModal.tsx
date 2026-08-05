import React, { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Box, Typography, Divider, Dialog, DialogContent } from '@mui/material';
import { CustomButton } from '../components';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { storeService } from '../services/storeService';
import type { StoreProfileResponse } from '../types/store';
import { useAppSelector } from '../store/hooks';

export interface RefundSummaryModalProps {
  open: boolean;
  onClose: () => void;
  orderData: any;
  refundSelections: Record<number, number>;
  reason: string;
  approvedBy?: { name?: string; roleName?: string } | null;
}

export const RefundSummaryModal: React.FC<RefundSummaryModalProps> = ({ open, onClose, orderData, refundSelections, reason, approvedBy }) => {
  const refundRef = useRef<HTMLDivElement>(null);
  const { currentBranchId, activeShift } = useAppSelector((state) => state.pos);
  const [storeProfile, setStoreProfile] = useState<StoreProfileResponse | null>(null);
  const [branchName, setBranchName] = useState<string>('');

  useEffect(() => {
    if (open) {
      storeService.getStoreProfile()
        .then((res) => {
          if (res?.data) setStoreProfile(res.data);
        })
        .catch((err) => console.error('Failed to fetch store profile:', err));

      if (orderData?.branchName) {
        setBranchName(orderData.branchName);
      } else {
        const branchId = orderData?.branchId || currentBranchId || activeShift?.branchId;
        if (branchId) {
          storeService.getAllBranches()
            .then((res) => {
              const branch = res?.data?.find(b => b.id === branchId);
              if (branch) setBranchName(branch.branchName);
            })
            .catch(() => {});
        }
      }
    }
  }, [open, orderData, currentBranchId, activeShift]);


  const handlePrint = useReactToPrint({
    contentRef: refundRef,
    documentTitle: `Refund-${orderData?.receiptNumber || 'POS'}`,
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
        #printable-refund-box {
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

  if (!orderData) return null;

  const receiptNumber = orderData.receiptNumber || '-';
  const refundDate = new Date().toISOString();
  
  const refundedItems = orderData.items.filter((item: any) => refundSelections[item.productId] > 0);
  const totalRefundAmount = refundedItems.reduce((sum: number, item: any) => sum + ((item.effectiveUnitPrice ?? item.unitPrice) * refundSelections[item.productId]), 0);

  const formatDateTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth classes={{ paper: 'rounded-[24px] overflow-hidden' }}>
      <DialogContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        
        {/* Success Icon */}
        <Box sx={{ width: 80, height: 80, borderRadius: '50%', bgcolor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2, border: '4px solid', borderColor: '#fee2e2' }}>
          <CheckCircleIcon color="error" sx={{ fontSize: 48 }} />
        </Box>
        
        {/* Header Titles */}
        <Typography variant="h5" sx={{ fontWeight: 900, color: 'text.primary', mb: 0.5 }}>
          Refund Successful
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'medium', mb: 4, letterSpacing: 0.5 }}>
          Receipt: {receiptNumber}
        </Typography>
        
        {/* Receipt Box */}
        <Box id="printable-refund-box" ref={refundRef} sx={{ width: '100%', bgcolor: 'grey.50', borderRadius: 4, border: '1px dashed', borderColor: 'grey.300', p: 3, mb: 4 }}>
          {/* Thermal Refund Header */}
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
            <Typography sx={{ fontWeight: 900, fontSize: '18px', letterSpacing: 1, color: 'error.main', textTransform: 'uppercase' }}>
              {(storeProfile?.storeName || 'THRIFT FLOW') + ' - REFUND'}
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
              REFUND FOR RCPT: {receiptNumber}
            </Typography>
            <Typography sx={{ fontSize: '11px', color: 'text.secondary', fontFamily: 'monospace' }}>
              {formatDateTime(refundDate)}
            </Typography>
          </Box>
          <Divider sx={{ my: 1.5, borderStyle: 'dashed', borderColor: 'grey.400' }} />

          {/* Items List */}
          <Box sx={{ mb: 2 }}>
            {refundedItems.map((item: any, idx: number) => {
              const qty = refundSelections[item.productId];
              const amount = (item.effectiveUnitPrice ?? item.unitPrice) * qty;
              
              return (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, alignItems: 'flex-start', textAlign: 'left' }}>
                  <Box>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'medium' }}>
                      {item.name} {qty > 1 ? `x${qty}` : ''}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontStyle: 'italic', display: 'block' }}>
                      Reason: {reason}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                    ฿{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
              );
            })}
          </Box>
          
          <Divider sx={{ my: 2, borderStyle: 'dashed', borderColor: 'grey.300' }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
             <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Approved By</Typography>
             <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
               {approvedBy?.name ? `${approvedBy.name}${approvedBy.roleName ? ` (${approvedBy.roleName})` : ''}` : 'Manager'}
             </Typography>
          </Box>
          
          <Divider sx={{ my: 2, borderStyle: 'dashed', borderColor: 'grey.300' }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <Typography variant="subtitle1" sx={{ color: 'text.primary', fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1 }}>Total Refund</Typography>
            <Typography variant="h4" sx={{ fontWeight: 900, color: 'error.main' }}>฿{totalRefundAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Typography>
          </Box>

          <Divider sx={{ my: 1.5, borderStyle: 'dashed', borderColor: 'grey.400' }} />
          {/* Thermal Refund Footer */}
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 'bold', color: 'text.secondary', whiteSpace: 'pre-line' }}>
              {storeProfile?.receiptFooter || 'Refund processed successfully.\nPlease retain this slip for your records.'}
            </Typography>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2, width: '100%' }} className="no-print">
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
};
