import React, { useState } from 'react';
import { Alert, Stack, Typography, InputAdornment, Box } from '@mui/material';
import LockClockIcon from '@mui/icons-material/LockClock';
import { CustomModal } from '../components/CustomModal';
import { CustomTextField } from '../components/CustomTextField';
import { CustomButton } from '../components/CustomButton';
import { posService } from '../services/posService';
import type { POSShiftResponse } from '../types/pos';

interface CloseShiftModalProps {
  open: boolean;
  onClose: () => void;
  shift: POSShiftResponse | null;
  onSuccess: (summary: any) => void;
}

export const CloseShiftModal: React.FC<CloseShiftModalProps> = ({
  open,
  onClose,
  shift,
  onSuccess,
}) => {
  const [actualCash, setActualCash] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!shift) {
      setErrorMsg('No active shift found to close.');
      return;
    }

    if (actualCash === '' || isNaN(parseFloat(actualCash))) {
      setErrorMsg('Please enter the actual cash amount counted in the drawer.');
      return;
    }

    const cashVal = parseFloat(actualCash);
    if (cashVal < 0) {
      setErrorMsg('Actual cash amount cannot be negative.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await posService.closeShift(shift.id, {
        actualCash: cashVal,
        remarks: remarks.trim() || undefined,
      });

      if (res.result?.isSuccess || res.result?.status === '200' || res.result?.status === '201' || res.data) {
        onSuccess(res.data);
        onClose();
      } else {
        setErrorMsg(res.result?.message || 'Failed to close POS shift.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'An error occurred while closing shift.');
    } finally {
      setIsSubmitting(false);
    }
  };


  const modalTitle = (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ p: 1.25, borderRadius: 2.5, bgcolor: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <LockClockIcon />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 }, lineHeight: 1.2 }}>
          Close POS Shift
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.25 }}>
          Reconcile cash drawer and end sales operations
        </Typography>
      </Box>
    </Box>
  );

  return (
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
          <CustomButton variant="contained" color="warning" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Closing Shift...' : 'Close Shift & End Day'}
          </CustomButton>
        </Stack>
      }
    >
      <Stack spacing={3} sx={{ pt: 1.5, pb: 1 }}>

        {/* Shift Summary Card */}
        {shift && (
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              p: 2,
              borderRadius: 3,
              border: '1.5px solid',
              borderColor: 'rgba(217, 119, 6, 0.25)',
              bgcolor: 'rgba(255, 251, 235, 0.8)',
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 4,
                bgcolor: '#d97706',
                borderRadius: '12px 0 0 12px',
              },
            }}
          >
            {/* Icon */}
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2.5,
                bgcolor: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(217, 119, 6, 0.3)',
              }}
            >
              <LockClockIcon sx={{ color: '#fff', fontSize: 22 }} />
            </Box>

            {/* Info */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.68rem', display: 'block', mb: 0.5 }}
              >
                Closing Shift
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mt: 0.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: '#78716c', fontWeight: 500, fontSize: '0.7rem' }}>
                    Shift ID
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                    #{shift.id}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: '#78716c', fontWeight: 500, fontSize: '0.7rem' }}>
                    Opening Cash
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
                    ฿{shift.startingCash.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}

        {errorMsg && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <CustomTextField
          label="Actual Cash Counted (THB) *"
          type="number"
          fullWidth
          value={actualCash}
          onChange={(e: any) => setActualCash(e.target.value)}
          disabled={isSubmitting}
          error={!!errorMsg}
          helperText="Count the physical cash in the drawer, then enter the total"
          InputProps={{
            startAdornment: <InputAdornment position="start">฿</InputAdornment>,
          }}
          inputProps={{ min: 0, step: 'any' }}
          autoFocus
        />

        <CustomTextField
          label="Remarks / Notes (Optional)"
          fullWidth
          multiline
          rows={2}
          value={remarks}
          onChange={(e: any) => setRemarks(e.target.value)}
          disabled={isSubmitting}
          placeholder="e.g. Paid out 150 THB for store supplies..."
        />
      </Stack>
    </CustomModal>
  );
};
