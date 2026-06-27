import React, { useState } from 'react';
import { Card, CardContent, Typography, Divider, Box, Avatar } from '@mui/material';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { CustomButton } from '../components';
import { InviteEmployeeModal } from '../modals';
import { useAppSelector } from '../store/hooks';

export const SettingsPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [isInviteModalOpen, setInviteModalOpen] = useState(false);

  // เช็คว่ามีสิทธิ์ในการส่งคำเชิญหรือไม่ (Owner หรือ Manager เท่านั้น)
  const canInvite = user?.role === 'Owner' || user?.role === 'Manager';

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      
      {/* Header */}
      <div>
        <Typography variant="h4" className="font-bold text-slate-800 flex items-center gap-2">
          <SettingsOutlinedIcon fontSize="large" className="text-primary" />
          Settings
        </Typography>
        <Typography variant="body1" className="text-slate-500 mt-1">
          Manage your system preferences and team members.
        </Typography>
      </div>

      <Divider />

      {/* Staff Management Section */}
      <Card className="rounded-2xl shadow-sm border border-slate-200">
        <CardContent className="p-6">
          <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <Typography variant="h6" className="font-bold text-slate-800">
                Staff Management
              </Typography>
              <Typography variant="body2" className="text-slate-500">
                Invite new members to join your team and manage their access.
              </Typography>
            </div>
            
            {/* ซ่อนปุ่มนี้ถ้าไม่ใช่ Owner หรือ Manager */}
            {canInvite && (
              <CustomButton
                variant="contained"
                startIcon={<GroupAddOutlinedIcon />}
                onClick={() => setInviteModalOpen(true)}
              >
                Invite Employee
              </CustomButton>
            )}
          </Box>

          {/* User Profile Info (Current User) */}
          <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4 border border-slate-100">
            <Avatar className="bg-primary">{user?.name?.charAt(0) || 'U'}</Avatar>
            <div>
              <Typography variant="subtitle1" className="font-bold text-slate-800">
                {user?.name}
              </Typography>
              <Typography variant="body2" className="text-slate-500">
                {user?.email} • <span className="font-medium text-primary">{user?.role}</span>
              </Typography>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invite Modal Component */}
      <InviteEmployeeModal 
        open={isInviteModalOpen} 
        onClose={() => setInviteModalOpen(false)} 
      />

    </div>
  );
};
