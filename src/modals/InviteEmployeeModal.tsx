import React, { useState, useEffect } from 'react';
import { MenuItem, Select, InputLabel, FormControl, Alert } from '@mui/material';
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
  const [errorMsg, setErrorMsg] = useState('');

  // ล้างค่าเมื่อเปิด/ปิด Modal
  useEffect(() => {
    if (open) {
      setEmail('');
      setRoleId(3);
      setSuccessMsg('');
      setErrorMsg('');
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    
    if (!email) {
      setErrorMsg('Email is required.');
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
      setEmail(''); // ล้างช่องกรอกอีเมลหลังส่งสำเร็จ
    } catch (error: any) {
      const rawData = error.response?.data?.data;
      const serverMsg = typeof rawData === 'string' 
        ? rawData 
        : rawData?.errorDesc || error.response?.data?.message || 'Failed to send invitation.';
      setErrorMsg(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const actions = (
    <>
      <CustomButton 
        variant="outlined" 
        onClick={onClose} 
        disabled={isSubmitting}
      >
        Cancel
      </CustomButton>
      <CustomButton 
        variant="contained" 
        type="submit" 
        disabled={isSubmitting || !email}
      >
        {isSubmitting ? 'Sending...' : 'Send Invitation'}
      </CustomButton>
    </>
  );

  return (
    <CustomModal
      open={open}
      onClose={!isSubmitting ? onClose : undefined}
      title="Invite New Staff"
      onSubmit={handleSubmit}
      actions={actions}
    >
      {successMsg ? <Alert severity="success">{successMsg}</Alert> : null}
      {errorMsg ? <Alert severity="error">{errorMsg}</Alert> : null}
      
      <CustomTextField
        label="Employee Email"
        type="email"
        fullWidth
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={isSubmitting}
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
  );
};
