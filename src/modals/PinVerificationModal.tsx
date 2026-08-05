import React, { useState } from 'react';
import { Typography, CircularProgress, Stack } from '@mui/material';
import { CustomModal, CustomButton, PinInput } from '../components';
import LockIcon from '@mui/icons-material/Lock';

export interface PinVerificationModalProps {
  open: boolean;
  onClose: () => void;
  onVerify: (pin: string) => Promise<void>;
  title?: string;
  description?: string;
  cancelLabel?: string;
}

export const PinVerificationModal: React.FC<PinVerificationModalProps> = ({
  open,
  onClose,
  onVerify,
  title = 'Verification Required',
  description = 'Please enter your X-PIN to confirm this action.',
  cancelLabel = 'Cancel',
}) => {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('PIN is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onVerify(pin);
      setPin(''); // clear on success
    } catch (err: any) {
      setError(err.response?.data?.data || 'Invalid PIN or an error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPin('');
    setError('');
    onClose();
  };

  const actions = (
    <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
      <CustomButton variant="outlined" color="error" onClick={handleClose} disabled={loading} type="button">
        {cancelLabel}
      </CustomButton>
      <CustomButton variant="contained" color="primary" type="submit" disabled={loading} startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LockIcon />}>
        Confirm
      </CustomButton>
    </Stack>
  );

  return (
    <CustomModal open={open} onClose={handleClose} title={title} actions={actions} onSubmit={handleSubmit} maxWidth="xs">
      <Typography variant="body2" color="text.secondary" className="mb-2">
        {description}
      </Typography>
      <PinInput
        value={pin}
        onChange={(val) => {
          setPin(val);
          if (error) setError('');
        }}
        disabled={loading}
      />
      {error && (
        <Typography color="error" variant="caption" className="text-center block mt-2">
          {error}
        </Typography>
      )}
    </CustomModal>
  );
};
