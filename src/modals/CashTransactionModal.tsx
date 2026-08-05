import React, { useState } from 'react';
import { Box, Typography, Stack, Alert, InputAdornment } from '@mui/material';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import { CustomModal } from '../components/CustomModal';
import { CustomTextField } from '../components/CustomTextField';
import { CustomButton } from '../components/CustomButton';
import { posService } from '../services/posService';
import { PinVerificationModal } from './PinVerificationModal';

interface CashTransactionModalProps {
  open: boolean;
  onClose: () => void;
  branchId: number;
  onSuccess: (amount: number, type: string) => void;
}

const CashTransactionModal: React.FC<CashTransactionModalProps> = ({
  open,
  onClose,
  branchId,
  onSuccess
}) => {
  const [transactionType, setTransactionType] = useState<'CASH_IN' | 'CASH_OUT'>('CASH_IN');
  const [amount, setAmount] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [showPinModal, setShowPinModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Reset form when opened
  React.useEffect(() => {
    if (open) {
      setTransactionType('CASH_IN');
      setAmount('');
      setRemarks('');
      setErrorMsg(null);
      setShowPinModal(false);
    }
  }, [open]);

  const executeTransaction = async (pin?: string) => {
    setIsSubmitting(true);
    try {
      const parsedAmount = parseFloat(amount);
      const payload = {
        TransactionType: transactionType,
        Amount: parsedAmount,
        Remarks: remarks.trim() || (transactionType === 'CASH_IN' ? 'Put the money in the drawer.' : 'Take the money out of the drawer.'),
        ManagerPin: pin
      };

      const res = await posService.addCashTransaction(branchId, payload);

      const isSuccess = res.result?.value === 'P' || res.result?.code === '200' || res.result?.isSuccess || res.result?.status === '200' || res.result?.status === '201';

      if (isSuccess) {
        onSuccess(parsedAmount, transactionType);
        onClose();
      } else {
        throw new Error(res.result?.showText || res.result?.message || 'Failed to process cash transaction. Please try again.');
      }
    } catch (err: any) {
      if (pin) throw err; // Re-throw to PinVerificationModal if it was a pin transaction
      setErrorMsg(err.response?.data?.message || err.message || 'An error occurred while processing cash transaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid amount greater than 0.');
      return;
    }

    if (transactionType === 'CASH_OUT') {
      setShowPinModal(true);
    } else {
      await executeTransaction();
    }
  };

  const modalTitle = (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ p: 1.25, borderRadius: 2.5, bgcolor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <CurrencyExchangeIcon />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 }, lineHeight: 1.2 }}>
          Manage Drawer Cash
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.25 }}>
          Cash In / Out operations for the current shift
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      <CustomModal
        open={open}
        onClose={!isSubmitting ? onClose : undefined}
        title={modalTitle}
        onSubmit={handleSubmit}
        maxWidth="xs"
        actions={
          <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
            <CustomButton variant="outlined" color="error" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </CustomButton>
            <CustomButton type="submit" variant="contained" color={transactionType === 'CASH_IN' ? 'success' : 'error'} disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Confirm Transaction'}
            </CustomButton>
          </Stack>
        }
      >
        <Stack spacing={2.5} sx={{ py: 1 }}>
          {/* Toggle Cards */}
          <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
            <Box
              onClick={() => setTransactionType('CASH_IN')}
              sx={{
                flex: 1,
                p: 2,
                borderRadius: 2,
                border: '2px solid',
                borderColor: transactionType === 'CASH_IN' ? '#10b981' : '#e2e8f0',
                bgcolor: transactionType === 'CASH_IN' ? '#ecfdf5' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: transactionType === 'CASH_IN' ? '#10b981' : '#cbd5e1'
                }
              }}
            >
              <Typography sx={{ fontWeight: 700, color: transactionType === 'CASH_IN' ? '#059669' : '#64748b', fontSize: 15 }}>
                📥 CASH IN
              </Typography>
              <Typography variant="caption" sx={{ color: transactionType === 'CASH_IN' ? '#047857' : '#94a3b8', mt: 0.5 }}>
                Put the money in the drawer.
              </Typography>
            </Box>
            <Box
              onClick={() => setTransactionType('CASH_OUT')}
              sx={{
                flex: 1,
                p: 2,
                borderRadius: 2,
                border: '2px solid',
                borderColor: transactionType === 'CASH_OUT' ? '#f43f5e' : '#e2e8f0',
                bgcolor: transactionType === 'CASH_OUT' ? '#fff1f2' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: transactionType === 'CASH_OUT' ? '#f43f5e' : '#cbd5e1'
                }
              }}
            >
              <Typography sx={{ fontWeight: 700, color: transactionType === 'CASH_OUT' ? '#e11d48' : '#64748b', fontSize: 15 }}>
                📤 CASH OUT
              </Typography>
              <Typography variant="caption" sx={{ color: transactionType === 'CASH_OUT' ? '#be123c' : '#94a3b8', mt: 0.5 }}>
                Take the money out of the drawer.
              </Typography>
            </Box>
          </Stack>

          {errorMsg && <Alert severity="error" className="rounded-xl">{errorMsg}</Alert>}

          <CustomTextField
            label="Amount (THB)"
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(e.target.value)}
            required
            autoFocus
            fullWidth
            InputProps={{
              startAdornment: <InputAdornment position="start">฿</InputAdornment>,
              inputProps: { min: 0.01, step: '0.01' }
            }}
          />

          <CustomTextField
            label="Remarks (Optional)"
            placeholder="e.g., Change, Pay for shipping"
            value={remarks}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRemarks(e.target.value)}
            fullWidth
          />

        </Stack>
      </CustomModal>

      {showPinModal && (
        <PinVerificationModal
          open={showPinModal}
          onClose={() => setShowPinModal(false)}
          onVerify={async (pin) => {
            try {
              await executeTransaction(pin);
              setShowPinModal(false);
            } catch (err) {
              throw err;
            }
          }}
          title="Manager Approval Required"
          description="Please enter Manager PIN to approve CASH OUT transaction."
        />
      )}
    </>
  );
};

export default CashTransactionModal;
