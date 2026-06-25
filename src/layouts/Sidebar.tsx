import React from 'react';
import { Drawer, Box, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { NavLink } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import InventoryIcon from '@mui/icons-material/Inventory';
import SettingsIcon from '@mui/icons-material/Settings';
import { ROUTE_PATH } from '../constant/const';

export interface SidebarProps {
  mobileOpen: boolean;
  handleDrawerToggle: () => void;
  drawerWidth: number;
}

const MENU_ITEMS = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: ROUTE_PATH.DASHBOARD },
  { text: 'POS', icon: <PointOfSaleIcon />, path: ROUTE_PATH.POS },
  { text: 'Inventory', icon: <InventoryIcon />, path: ROUTE_PATH.INVENTORY },
  { text: 'Settings', icon: <SettingsIcon />, path: ROUTE_PATH.SETTINGS },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, handleDrawerToggle, drawerWidth }) => {
  const drawerContent = (
    <div className="h-full bg-white flex flex-col">
      {/* โลโก้ด้านบน Sidebar */}
      <Box className="h-16 flex items-center px-6 border-b border-slate-100">
        <Typography variant="h6" className="font-extrabold text-primary tracking-tight">
          ThriftFlow
        </Typography>
      </Box>
      
      {/* Menu */}
      <List className="flex-1 px-3 py-4 space-y-1">
        {MENU_ITEMS.map((item) => (
          <ListItem key={item.text} disablePadding>
            {/* ใช้ NavLink เพื่อทำระบบ Active Menu */}
            <ListItemButton
              component={NavLink}
              to={item.path}
              onClick={handleDrawerToggle} // ปิด sidebar เมื่อกดเมนูบนมือถือ
              className="rounded-lg text-slate-600"
              sx={{
                '&.active': {
                  bgcolor: 'rgba(17, 66, 50, 0.08)', 
                  color: 'primary.main',
                  '& .MuiListItemIcon-root': {
                    color: 'primary.main',
                  }
                }
              }}
            >
              <ListItemIcon className="min-w-[40px] text-slate-500">
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={<span className="font-medium">{item.text}</span>} 
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
    >
      {/* Mobile Drawer (Temporary) */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }} // ช่วยให้ทำงานบนมือถือได้ลื่นขึ้น
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: 'none' },
        }}
      >
        {drawerContent}
      </Drawer>
      
      {/* Desktop Drawer Permanent */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid #f1f5f9' },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};
