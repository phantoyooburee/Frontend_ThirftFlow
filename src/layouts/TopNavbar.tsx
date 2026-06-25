import React from 'react';
import { AppBar, Toolbar, IconButton, Avatar, Menu, MenuItem, Typography, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';

export interface TopNavbarProps {
  handleDrawerToggle: () => void;
  drawerWidth: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ handleDrawerToggle, drawerWidth }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  
  // State สำหรับควบคุม User Dropdown Menu
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    dispatch(logout()); // สั่งเรียก action logout จาก Redux
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      className="bg-white shadow-sm border-b border-slate-100"
      sx={{
        // ให้แถบบนเว้นระยะจากขอบซ้ายเท่ากับความกว้างของ Sidebar เฉพาะบน Desktop
        width: { md: `calc(100% - ${drawerWidth}px)` },
        ml: { md: `${drawerWidth}px` },
      }}
    >
      <Toolbar className="flex justify-between items-center h-16 px-4 sm:px-6">
        {/* Hamburger Menu แสดงเฉพาะ Mobile */}
        <IconButton
          aria-label="open drawer"
          edge="start"
          onClick={handleDrawerToggle}
          sx={{ mr: 2, display: { md: 'none' }, color: 'primary.main' }} // สี #114232 (primary)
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
          <IconButton onClick={handleMenu} size="small" className="p-0">
            <Avatar 
              alt={user?.name || 'User'} 
              className="bg-primary text-white w-9 h-9 font-bold text-sm"
            >
              {user?.name?.[0] || 'G'}
            </Avatar>
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            slotProps={{ 
              paper: { className: 'rounded-xl shadow-md border border-slate-100 mt-2 min-w-[150px]' } 
            }}
          >
            <MenuItem onClick={handleLogout} className="text-red-600 font-medium hover:bg-red-50">
              Logout
            </MenuItem>
          </Menu>
        </div>
      </Toolbar>
    </AppBar>
  );
};
