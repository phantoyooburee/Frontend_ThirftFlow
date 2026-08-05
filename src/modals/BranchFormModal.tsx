import React, { useState, useEffect } from 'react';
import { Stack, Typography, Box, Snackbar, Alert } from '@mui/material';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { CustomModal } from '../components/CustomModal';
import { CustomTextField } from '../components/CustomTextField';
import { CustomButton } from '../components/CustomButton';
import { storeService } from '../services/storeService';
import type { BranchResponse } from '../types/store';

interface BranchFormModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  branch: BranchResponse | null;
}

export const BranchFormModal: React.FC<BranchFormModalProps> = ({
  open,
  onClose,
  onSuccess,
  branch,
}) => {
  const [branchName, setBranchName] = useState('');
  const [locationDetails, setLocationDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  useEffect(() => {
    if (open) {
      if (branch) {
        setBranchName(branch.branchName || '');
        setLocationDetails(branch.locationDetails || '');
      } else {
        setBranchName('');
        setLocationDetails('');
      }
      setErrors({});
    }
  }, [open, branch]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!branchName.trim()) {
      newErrors.branchName = 'Branch Name is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const extractError = (errOrRes: any): string => {
    const payload = errOrRes?.response?.data || errOrRes;
    if (typeof payload?.data === 'string' && payload.data.trim()) {
      return payload.data;
    }
    if (typeof payload?.message === 'string' && payload.message.trim()) {
      return payload.message;
    }
    if (typeof payload?.title === 'string' && payload.title.trim()) {
      return payload.title;
    }
    if (typeof payload?.result?.message === 'string' && payload.result.message.trim()) {
      return payload.result.message;
    }
    if (typeof payload?.result?.description === 'string' && payload.result.description.trim()) {
      return payload.result.description;
    }
    if (typeof payload?.result?.showText === 'string' && payload.result.showText.trim()) {
      return payload.result.showText;
    }
    if (typeof payload === 'string' && payload.trim()) {
      return payload;
    }
    return errOrRes?.message || 'An error occurred.';
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      if (branch) {
        const res = await storeService.updateBranch(branch.id, {
          branchName: branchName.trim(),
          locationDetails: locationDetails.trim() || undefined,
        });
        if (res.result?.isSuccess || res.result?.status === '200' || (res.data && typeof res.data !== 'string')) {
          onSuccess();
          onClose();
        } else {
          const msg = extractError(res);
          setErrors({ branchName: msg });
          setSnackbar({ open: true, message: msg, severity: 'error' });
        }
      } else {
        const res = await storeService.createBranch({
          branchName: branchName.trim(),
          locationDetails: locationDetails.trim() || undefined,
        });
        if (res.result?.isSuccess || res.result?.status === '200' || res.result?.status === '201' || (res.data && typeof res.data !== 'string')) {
          onSuccess();
          onClose();
        } else {
          const msg = extractError(res);
          setErrors({ branchName: msg });
          setSnackbar({ open: true, message: msg, severity: 'error' });
        }
      }
    } catch (err: any) {
      const msg = extractError(err);
      setErrors({ branchName: msg });
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
        <StorefrontIcon />
      </Box>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
          {branch ? 'Edit Branch' : 'Add New Branch'}
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
          {branch ? `Update details for #${branch.id}` : 'Create a new sales location or retail branch'}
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
        maxWidth="sm"
        actions={
          <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
            <CustomButton variant="outlined" color="error" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </CustomButton>
            <CustomButton variant="contained" color="primary" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : branch ? 'Save Changes' : 'Create Branch'}
            </CustomButton>
          </Stack>
        }
      >
        <Stack spacing={3} sx={{ pt: 1, pb: 1 }}>
          <CustomTextField
            label="Branch Name *"
            fullWidth
            value={branchName}
            onChange={(e: any) => {
              setBranchName(e.target.value);
              if (errors.branchName) setErrors({});
            }}
            disabled={isSubmitting}
            error={!!errors.branchName}
            helperText={errors.branchName}
            placeholder="e.g. Siam Square Main Branch"
            autoFocus
          />

          <CustomTextField
            label="Location Details"
            fullWidth
            multiline
            rows={3}
            value={locationDetails}
            onChange={(e: any) => setLocationDetails(e.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. 2nd Floor, Siam Kit Building..."
          />
        </Stack>
      </CustomModal>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};
