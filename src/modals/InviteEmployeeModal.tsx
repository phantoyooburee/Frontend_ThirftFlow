import React, { useState, useEffect } from 'react';
import { MenuItem, Select, InputLabel, FormControl, Alert, Stack, Box, Typography, Snackbar } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { CustomButton, CustomTextField, CustomModal } from '../components';
import api from '../services/api';
import { API_PATH } from '../constant';
import type { InviteEmployeeRequest, ResultListReply } from '../types/auth';
import { useAppSelector } from '../store/hooks';

interface InviteEmployeeModalProps {
  open: boolean;
  onClose: () => void;
}

export const InviteEmployeeModal: React.FC<InviteEmployeeModalProps> = ({ open, onClose }) => {
  const { user } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState<number>(3); // Default: 3 = Staff

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  // ล้างค่าเมื่อเปิด/ปิด Modal
  useEffect(() => {
    if (open) {
      setEmail('');
      setRoleId(3);
      setSuccessMsg('');
      setErrors({});
    }
  }, [open]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSuccessMsg('');
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        newErrors.email = 'Email format is incorrect.';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: InviteEmployeeRequest = {
        email: email.trim(),
        roleId: roleId,
      };

      await api.post<ResultListReply<any>>(API_PATH.AUTH.INVITE, payload);
      setSuccessMsg('Invitation sent successfully!');
      setSnackbar({ open: true, message: 'Invitation sent successfully!', severity: 'success' });
      setEmail(''); // ล้างช่องกรอกอีเมลหลังส่งสำเร็จ
    } catch (error: any) {
      const rawData = error.response?.data?.data;
      const serverMsg = typeof rawData === 'string'
        ? rawData
        : rawData?.errorDesc || error.response?.data?.message || 'Failed to send invitation.';
      setErrors({ email: serverMsg });
      setSnackbar({ open: true, message: serverMsg, severity: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const actions = (
    <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
      <CustomButton
        variant="outlined"
        color="error"
        onClick={onClose}
        disabled={isSubmitting}
      >
        Cancel
      </CustomButton>
      <CustomButton
        variant="contained"
        color="primary"
        type="submit"
        disabled={isSubmitting || !email}
      >
        {isSubmitting ? 'Sending...' : 'Send Invitation'}
      </CustomButton>
    </Stack>
  );

  return (
    <>
      <CustomModal
        open={open}
        onClose={!isSubmitting ? onClose : undefined}
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
              <PersonAddIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
                Invite New Staff
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
                Add a new member to your team
              </Typography>
            </Box>
          </Box>
        }
        onSubmit={handleSubmit}
        actions={actions}
      >
        {successMsg ? <Alert severity="success">{successMsg}</Alert> : null}

        <CustomTextField
          label="Employee Email"
          type="email"
          fullWidth
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
          }}
          disabled={isSubmitting}
          error={!!errors.email}
          helperText={errors.email}
        />

        <FormControl fullWidth>
          <InputLabel id="role-select-label">Assign Role</InputLabel>
          <Select
            labelId="role-select-label"
            value={roleId}
            label="Assign Role"
            onChange={(e) => setRoleId(Number(e.target.value))}
            disabled={isSubmitting}
            sx={{ borderRadius: '12px' }}
          >
            {/* Owner (Level 1) สามารถเชิญ Owner (Level 1) และ Manager (Level 2) ได้ */}
            {user?.role === 'Owner' && [
              <MenuItem key={1} value={1}>Owner</MenuItem>,
              <MenuItem key={2} value={2}>Manager</MenuItem>
            ]}
            {/* ทุกคนที่เป็น Owner หรือ Manager สามารถเชิญ Staff (Level 3) ได้ */}
            <MenuItem value={3}>Staff</MenuItem>
          </Select>
        </FormControl>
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
