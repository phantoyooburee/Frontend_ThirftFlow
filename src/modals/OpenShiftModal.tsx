import React, { useState, useEffect } from 'react';
import { Alert, Stack, Typography, InputAdornment, Box } from '@mui/material';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import { CustomModal } from '../components/CustomModal';
import { CustomTextField } from '../components/CustomTextField';
import { CustomButton } from '../components/CustomButton';
import { posService } from '../services/posService';
import type { BranchResponse } from '../types/store';

interface OpenShiftModalProps {
  open: boolean;
  onClose: () => void;
  branchId: number | null;
  branches?: BranchResponse[];
  onSuccess: (selectedBranchId: number) => void;
}

export const OpenShiftModal: React.FC<OpenShiftModalProps> = ({
  open,
  onClose,
  branchId,
  branches = [],
  onSuccess,
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState<number | ''>(branchId || '');
  const [startingCash, setStartingCash] = useState<string>('0');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (branchId) {
        setSelectedBranchId(branchId);
      } else if (branches.length > 0) {
        const activeBranches = branches.filter((b) => b.isActive);
        setSelectedBranchId(activeBranches[0]?.id || branches[0]?.id || '');
      }
    }
  }, [open, branchId, branches]);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!selectedBranchId) {
      setErrorMsg('No branch selected. Please select a branch or market location first.');
      return;
    }

    const cashVal = parseFloat(startingCash);
    if (isNaN(cashVal) || cashVal < 0) {
      setErrorMsg('Please enter a valid starting cash amount (0 or greater).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await posService.openShift({
        branchId: Number(selectedBranchId),
        startingCash: cashVal,
      });

      if (res.result?.isSuccess || res.result?.status === '200' || res.result?.status === '201' || res.data?.shiftId) {
        onSuccess(Number(selectedBranchId));
        onClose();
      } else {
        setErrorMsg(res.result?.message || 'Failed to open POS shift. Please try again.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'An error occurred while opening shift.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ p: 1.25, borderRadius: 2.5, bgcolor: '#d1fae5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <PointOfSaleIcon />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 }, lineHeight: 1.2 }}>
          Open POS Shift
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.25 }}>
          Start sales operations and initialize cash drawer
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
          <CustomButton variant="contained" color="primary" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Opening Shift...' : 'Open Shift'}
          </CustomButton>
        </Stack>
      }
    >
      <Stack spacing={3} sx={{ pt: 1.5, pb: 1 }}>
        <Alert
          severity="success"
          sx={{
            borderRadius: 3,
            p: 2,
            boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
            border: '1px solid',
            borderColor: 'emerald.200',
            bgcolor: 'emerald.50',
          }}
        >
          Opening a shift unlocks POS barcode scanning, product checkout, and cash drawer tracking.
        </Alert>

        {errorMsg && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {errorMsg}
          </Alert>
        )}


        {selectedBranchId && (() => {
          const branch = branches.find(b => b.id === selectedBranchId);
          return (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                borderRadius: 3,
                border: '1.5px solid',
                borderColor: 'rgba(5, 150, 105, 0.25)',
                bgcolor: 'rgba(236, 253, 245, 0.7)',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 4,
                  bgcolor: '#059669',
                  borderRadius: '12px 0 0 12px',
                },
              }}
            >
              {/* Icon circle */}
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2.5,
                  bgcolor: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(5, 150, 105, 0.3)',
                }}
              >
                <Typography sx={{ fontSize: 20, lineHeight: 1 }}>🏪</Typography>
              </Box>

              {/* Text block */}
              <Box sx={{ flex: 1, minWidth: 0, pl: 0.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: '#065f46',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    fontSize: '0.68rem',
                    display: 'block',
                    mb: 0.3,
                  }}
                >
                  Selling at Branch
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 800,
                    color: '#1e293b',
                    fontSize: '0.95rem',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {branch?.branchName || `Branch #${selectedBranchId}`}
                </Typography>
                {branch?.locationDetails && (
                  <Typography
                    variant="caption"
                    sx={{ color: '#6b7280', fontWeight: 500, fontSize: '0.75rem' }}
                  >
                    {branch.locationDetails}
                  </Typography>
                )}
              </Box>

              {/* Status indicator */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: '#059669',
                    boxShadow: '0 0 0 3px rgba(5, 150, 105, 0.2)',
                    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: '#059669', fontSize: '0.72rem' }}
                >
                  Active
                </Typography>
              </Box>
            </Box>
          );
        })()}



        <CustomTextField
          label="Starting Cash (THB) *"
          type="number"
          fullWidth
          value={startingCash}
          onChange={(e: any) => setStartingCash(e.target.value)}
          disabled={isSubmitting}
          error={!!errorMsg}
          helperText="Enter the amount of change cash currently in the drawer"
          InputProps={{
            startAdornment: <InputAdornment position="start">฿</InputAdornment>,
          }}
          inputProps={{ min: 0, step: 'any' }}
          autoFocus
        />
      </Stack>
    </CustomModal>
  );
};

