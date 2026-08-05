import React, { useState, useEffect } from 'react';
import { MenuItem, Stack, Typography, Box, Snackbar, Alert } from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import { CustomModal, CustomTextField, CustomButton } from '../components';

export interface AdjustStockModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (quantity: number, actionType: string, note?: string) => void;
  productName: string;
  apiError?: string;
}

const ACTION_OPTIONS = [
  { value: 'IN_RESTOCK', label: 'In Restock (Add Stock)' },
  { value: 'OUT_DAMAGE', label: 'Out Damage (Remove Stock)' },
  { value: 'OUT_LOST', label: 'Out Lost (Remove Stock)' },
  { value: 'OUT_INTERNAL', label: 'Out Internal Use (Remove Stock)' },
  { value: 'AUDIT_CORRECTION', label: 'Audit Correction (Set Stock)' },
];

export const AdjustStockModal: React.FC<AdjustStockModalProps> = ({
  open,
  onClose,
  onSubmit,
  productName,
  apiError,
}) => {
  const [quantity, setQuantity] = useState<number | ''>('');
  const [actionType, setActionType] = useState<string>('IN_RESTOCK');
  const [note, setNote] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  useEffect(() => {
    if (apiError) {
      setSnackbar({ open: true, message: apiError, severity: 'error' });
    }
  }, [apiError]);

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {};
    if (quantity === '') newErrors.quantity = 'Quantity is required';
    else if (Number(quantity) < 0) newErrors.quantity = 'Quantity cannot be negative';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSnackbar({ open: true, message: newErrors.quantity || 'Please check input fields', severity: 'error' });
      return;
    }
    onSubmit(Number(quantity), actionType, note);
  };

  const handleClose = () => {
    setQuantity('');
    setActionType('IN_RESTOCK');
    setNote('');
    setErrors({});
    onClose();
  };

  const actions = (
    <Stack direction="row" spacing={2} sx={{ width: '100%', justifyContent: 'space-between' }}>
      <CustomButton variant="outlined" color="error" onClick={handleClose}>
        Cancel
      </CustomButton>
      <CustomButton variant="contained" color="primary" onClick={handleSubmit}>
        Adjust Stock
      </CustomButton>
    </Stack>
  );

  const isQuantityError = apiError && (apiError.toLowerCase().includes('quantity') || apiError.toLowerCase().includes('stock'));
  const isActionError = apiError && apiError.toLowerCase().includes('action');
  const isUniqueItemError = apiError && apiError.toLowerCase().includes('unique');

  return (
    <>
      <CustomModal
        open={open}
      onClose={handleClose}
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#0f172a', color: 'white', display: 'flex' }}>
            <TuneIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              Adjust Stock
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              {productName}
            </Typography>
          </Box>
        </Box>
      }
      actions={actions}
      onSubmit={handleSubmit}
    >
      <CustomTextField
        select
        fullWidth
        label="Action Type"
        value={actionType}
        onChange={(e) => setActionType(e.target.value)}
        required
        error={!!isActionError}
      >
        {ACTION_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </CustomTextField>
      
      <CustomTextField
        fullWidth
        type="number"
        label="Quantity"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
        required
        InputProps={{ inputProps: { min: 1 } }}
        error={!!errors.quantity || !!isQuantityError || !!isUniqueItemError}
        helperText={errors.quantity || (isQuantityError || isUniqueItemError ? apiError : (actionType === 'OUT_DAMAGE' || actionType === 'OUT_LOSS' ? 'Enter the number of items removed (positive number)' : 'Enter the quantity to add (positive number)'))}
      />

      <CustomTextField
        fullWidth
        label="Note (Optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        multiline
        rows={3}
        placeholder="Enter reason for adjustment..."
      />

      {apiError && !isQuantityError && !isActionError && !isUniqueItemError && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
          {apiError}
        </Alert>
      )}
    </CustomModal>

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
