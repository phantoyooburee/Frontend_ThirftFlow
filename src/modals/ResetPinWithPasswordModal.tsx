import React, { useState, useEffect } from 'react';
import { Alert, Stack, Box, Typography, Avatar } from '@mui/material';
import LockResetIcon from '@mui/icons-material/LockReset';
import SecurityIcon from '@mui/icons-material/Security';
import { CustomButton, CustomTextField, CustomModal } from '../components';
import { authService } from '../services/authService';

interface ResetPinWithPasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (msg: string) => void;
}

export const ResetPinWithPasswordModal: React.FC<ResetPinWithPasswordModalProps> = ({ open, onClose, onSuccess }) => {
  const [password, setPassword] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setPassword('');
      setNewPin('');
      setConfirmPin('');
      setErrorMsg('');
      setSuccessMsg('');
      setErrors({});
    }
  }, [open]);

  const handlePinChange = (setter: React.Dispatch<React.SetStateAction<string>>, fieldName?: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    if (val.length <= 6) {
      setter(val);
      if (fieldName && errors[fieldName]) {
        setErrors((prev) => ({ ...prev, [fieldName]: '' }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!password) newErrors.password = 'Account login password is required.';
    if (!newPin) newErrors.newPin = 'New PIN is required.';
    else if (newPin.length < 4) newErrors.newPin = 'PIN must be at least 4-6 digits.';
    if (!confirmPin) newErrors.confirmPin = 'Please confirm your new PIN.';
    else if (newPin !== confirmPin) newErrors.confirmPin = 'PINs do not match.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.resetPinWithPassword({
        password,
        newPin,
        confirmNewPin: confirmPin,
      });
      setSuccessMsg(typeof res?.data === 'string' ? res.data : 'PIN reset successfully!');
      if (onSuccess) {
        onSuccess('PIN reset successfully!');
      }
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      const apiErrors = error.response?.data?.errors;
      const rawData = error.response?.data?.data || error.response?.data?.message || error.response?.data?.title || 'Failed to reset PIN.';
      const msgStr = typeof rawData === 'string' ? rawData : JSON.stringify(rawData);

      const fieldErrors: Record<string, string> = {};
      if (apiErrors) {
        if (apiErrors.Password) fieldErrors.password = apiErrors.Password[0];
        if (apiErrors.NewPin) fieldErrors.newPin = apiErrors.NewPin[0];
        if (apiErrors.ConfirmNewPin) fieldErrors.confirmPin = apiErrors.ConfirmNewPin[0];
      }

      const lowerMsg = msgStr.toLowerCase();
      if (lowerMsg.includes('incorrect') || lowerMsg.includes('password')) {
        fieldErrors.password = msgStr;
      } else if (lowerMsg.includes('new pin') || lowerMsg.includes('same')) {
        fieldErrors.newPin = msgStr;
      } else if (lowerMsg.includes('match') || lowerMsg.includes('confirm')) {
        fieldErrors.confirmPin = msgStr;
      }

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setErrorMsg(msgStr);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: 'warning.main', width: 42, height: 42, boxShadow: 1, flexShrink: 0 }}>
        <LockResetIcon />
      </Avatar>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
          Reset PIN using Password
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b' }}>
          Recover your security PIN using account authentication
        </Typography>
      </Box>
    </Box>
  );

  const actions = (
    <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
      <CustomButton
        variant="outlined"
        color="error"
        onClick={onClose}
        disabled={isSubmitting}
        sx={{ minWidth: 100, fontWeight: 700, borderRadius: 2 }}
      >
        Cancel
      </CustomButton>
      <CustomButton
        variant="contained"
        color="warning"
        type="submit"
        disabled={isSubmitting}
        startIcon={<SecurityIcon />}
        sx={{ minWidth: 160, fontWeight: 700, borderRadius: 2, boxShadow: 2 }}
      >
        {isSubmitting ? 'Resetting...' : 'Reset Security PIN'}
      </CustomButton>
    </Stack>
  );

  return (
    <CustomModal
      open={open}
      onClose={!isSubmitting ? onClose : undefined}
      title={modalTitle}
      onSubmit={handleSubmit}
      actions={actions}
      maxWidth="sm"
    >
      <Stack spacing={3.5} sx={{ pt: 1.5, pb: 1 }}>
        <Alert severity="warning" sx={{ borderRadius: 3, p: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.03)', border: '1px solid', borderColor: 'amber.200', bgcolor: 'amber.50' }}>
          Forgot your current PIN? Enter your account login password below to authorize generating a new 4-6 digit PIN.
        </Alert>

        {successMsg && <Alert severity="success" sx={{ borderRadius: 2 }}>{successMsg}</Alert>}
        {errorMsg && <Alert severity="error" sx={{ borderRadius: 2 }}>{errorMsg}</Alert>}

        <CustomTextField
          label="Account Login Password *"
          type="password"
          fullWidth
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          disabled={isSubmitting}
          error={!!errors.password}
          helperText={errors.password || 'Enter the password you use to log into ThriftFlow'}
        />

        <CustomTextField
          label="New PIN *"
          type="password"
          fullWidth
          value={newPin}
          onChange={handlePinChange(setNewPin, 'newPin')}
          disabled={isSubmitting}
          error={!!errors.newPin}
          helperText={errors.newPin || 'Enter new 6 digit PIN'}
          inputProps={{ maxLength: 6, inputMode: 'numeric', pattern: '[0-9]*' }}
        />

        <CustomTextField
          label="Confirm New PIN *"
          type="password"
          fullWidth
          value={confirmPin}
          onChange={handlePinChange(setConfirmPin, 'confirmPin')}
          disabled={isSubmitting}
          error={!!errors.confirmPin}
          helperText={errors.confirmPin}
          inputProps={{ maxLength: 6, inputMode: 'numeric', pattern: '[0-9]*' }}
        />
      </Stack>
    </CustomModal>
  );
};
