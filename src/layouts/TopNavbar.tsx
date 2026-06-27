import React from 'react';
import { AppBar, Toolbar, IconButton, Avatar, Typography, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useAppSelector } from '../store/hooks';

export interface TopNavbarProps {
  handleDrawerToggle: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  drawerWidth: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ handleDrawerToggle, drawerWidth }) => {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      className="bg-white shadow-sm border-b border-slate-100"
      sx={{
        // ให้แถบบนเว้นระยะจากขอบซ้ายเท่ากับความกว้างของ Sidebar เฉพาะ Desktop
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
        zIndex: 1000,
      }}
    >
      <Toolbar className="flex justify-between items-center h-16 px-4 sm:px-6">
        {/* Hamburger Menu แสดงเฉพาะ Mobile */}
        <IconButton
          aria-label="open drawer"
          edge="start"
          onClick={(e) => {
            e.currentTarget.blur();
            handleDrawerToggle(e);
          }}
          sx={{ mr: 2, display: { md: 'none' }, color: 'primary.main' }} // สี #114232 is primary
        >
          <MenuIcon />
        </IconButton>

        {/* ที่ว่างดันของไปทางขวาเมื่ออยู่บน Desktop */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }} />

        {/* ฝั่งขวา: โปรไฟล์ผู้ใช้ */}
        <div className="flex items-center gap-3">
          <Typography variant="body2" className="text-slate-600 font-medium hidden sm:block">
            {user?.name || 'Guest User'}
          </Typography>
          <Avatar
            alt={user?.name || 'User'}
            className="bg-primary text-white w-9 h-9 font-bold text-sm"
          >
            {user?.name?.[0] || 'G'}
          </Avatar>
        </div>
      </Toolbar>
    </AppBar>
  );
};
