import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Box } from '@mui/material';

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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px', pt: 1, pb: 1 }}>
          {children}
        </Box>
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
      <DialogTitle className="font-bold text-slate-800 border-b border-slate-100 pb-4">
        {title}
      </DialogTitle>
      
      {onSubmit ? (
        <form onSubmit={onSubmit} className="flex flex-col">
          {innerContent}
        </form>
      ) : (
        innerContent
      )}
    </Dialog>
  );
};
