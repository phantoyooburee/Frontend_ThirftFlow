import React, { useState, useEffect } from 'react';
import { Alert, Stack, Box, Typography, Avatar, Snackbar } from '@mui/material';
import KeyIcon from '@mui/icons-material/Key';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { CustomButton, CustomTextField, CustomModal } from '../components';
import { authService } from '../services/authService';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (msg: string) => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ open, onClose, onSuccess }) => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  useEffect(() => {
    if (open) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrorMsg('');
      setSuccessMsg('');
      setErrors({});
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!oldPassword) newErrors.oldPassword = 'Current password is required.';
    if (!newPassword) newErrors.newPassword = 'New password is required.';
    else if (newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters.';
    else if (newPassword === oldPassword) newErrors.newPassword = 'New password cannot be the same as the old password.';
    if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your new password.';
    else if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.changePassword({
        oldPassword,
        newPassword,
        confirmNewPassword: confirmPassword,
      });
      const msg = typeof res?.data === 'string' ? res.data : 'Password changed successfully!';
      setSuccessMsg(msg);
      setSnackbar({ open: true, message: msg, severity: 'success' });
      if (onSuccess) {
        onSuccess('Password changed successfully!');
      }
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error: any) {
      const apiErrors = error.response?.data?.errors;
      const rawData = error.response?.data?.data || error.response?.data?.message || error.response?.data?.title || 'Failed to change password.';
      const msgStr = typeof rawData === 'string' ? rawData : JSON.stringify(rawData);

      const fieldErrors: Record<string, string> = {};
      if (apiErrors) {
        if (apiErrors.OldPassword) fieldErrors.oldPassword = apiErrors.OldPassword[0];
        if (apiErrors.NewPassword) fieldErrors.newPassword = apiErrors.NewPassword[0];
        if (apiErrors.ConfirmNewPassword) fieldErrors.confirmPassword = apiErrors.ConfirmNewPassword[0];
      }

      const lowerMsg = msgStr.toLowerCase();
      if (lowerMsg.includes('same as the old') || lowerMsg.includes('new password')) {
        fieldErrors.newPassword = msgStr;
      } else if (lowerMsg.includes('incorrect') || lowerMsg.includes('old password') || lowerMsg.includes('current password')) {
        fieldErrors.oldPassword = msgStr;
      } else if (lowerMsg.includes('match') || lowerMsg.includes('confirm')) {
        fieldErrors.confirmPassword = msgStr;
      }

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setErrorMsg(msgStr);
      }
      setSnackbar({ open: true, message: msgStr, severity: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = (
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: '#2363e1ff', width: 42, height: 42, boxShadow: 1, flexShrink: 0 }}>
        <KeyIcon />
      </Avatar>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
          Change Account Password
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b' }}>
          Update your credentials to keep your account secure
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
        type="submit"
        disabled={isSubmitting}
        startIcon={<LockOutlinedIcon />}
        sx={{ bgcolor: '#2363e1', minWidth: 160, fontWeight: 700, borderRadius: 2, boxShadow: 2 }}
      >
        {isSubmitting ? 'Saving...' : 'Save Password'}
      </CustomButton>
    </Stack>
  );

  return (
    <>
      <CustomModal
      open={open}
      onClose={!isSubmitting ? onClose : undefined}
      title={modalTitle}
      onSubmit={handleSubmit}
      actions={actions}
      maxWidth="sm"
    >
      <Stack spacing={3.5} sx={{ pt: 1.5, pb: 1 }}>
        <Alert severity="info" sx={{ borderRadius: 3, p: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.03)', border: '1px solid', borderColor: 'blue.200', bgcolor: 'blue.50' }}>
          Your new password must be at least <b>6 characters</b> long. We recommend using a mix of letters, numbers, and symbols.
        </Alert>

        {successMsg && <Alert severity="success" sx={{ borderRadius: 2 }}>{successMsg}</Alert>}
        {errorMsg && <Alert severity="error" sx={{ borderRadius: 2 }}>{errorMsg}</Alert>}

        <CustomTextField
          label="Current Password *"
          type="password"
          fullWidth
          value={oldPassword}
          onChange={(e) => {
            setOldPassword(e.target.value);
            if (errors.oldPassword) setErrors({ ...errors, oldPassword: '' });
          }}
          disabled={isSubmitting}
          error={!!errors.oldPassword}
          helperText={errors.oldPassword}
        />

        <CustomTextField
          label="New Password *"
          type="password"
          fullWidth
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (errors.newPassword) setErrors({ ...errors, newPassword: '' });
          }}
          disabled={isSubmitting}
          error={!!errors.newPassword}
          helperText={errors.newPassword}
        />

        <CustomTextField
          label="Confirm New Password *"
          type="password"
          fullWidth
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
          }}
          disabled={isSubmitting}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword}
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
