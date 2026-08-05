import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Stack } from '@mui/material';

export interface CustomModalProps {
  open: boolean;
  onClose?: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  fullWidth?: boolean;
  onSubmit?: (e: React.FormEvent) => void;
}

export const CustomModal: React.FC<CustomModalProps> = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = 'sm',
  fullWidth = true,
  onSubmit,
}) => {
  const innerContent = (
    <>
      <DialogContent dividers>
        <Stack spacing={3} sx={{ pt: 1, pb: 1 }}>
          {children}
        </Stack>
      </DialogContent>
      {actions && (
        <DialogActions className="p-4 border-t border-slate-100">
          {actions}
        </DialogActions>
      )}
    </>
  );

  return (
    <Dialog open={open} onClose={onClose} fullWidth={fullWidth} maxWidth={maxWidth}>
      <DialogTitle sx={{ p: { xs: 2, sm: 2.5 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        {title}
      </DialogTitle>
      
      {onSubmit ? (
        <form onSubmit={onSubmit} className="flex flex-col" noValidate>
          {innerContent}
        </form>
      ) : (
        innerContent
      )}
    </Dialog>
  );
};
