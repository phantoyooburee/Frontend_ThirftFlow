import React from 'react';
import { Drawer, Box, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Tooltip, IconButton, Avatar } from '@mui/material';
import { NavLink } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import InventoryIcon from '@mui/icons-material/Inventory';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import CampaignIcon from '@mui/icons-material/Campaign';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ManageHistoryIcon from '@mui/icons-material/ManageHistory';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { ROUTE_PATH } from '../constant/const';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';
import tfBrowserLogo from '../assets/TFBrownser.png';
export interface SidebarProps {
  mobileOpen: boolean;
  handleDrawerToggle: () => void;
  drawerWidth: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const MENU_ITEMS = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: ROUTE_PATH.DASHBOARD },
  { text: 'POS', icon: <PointOfSaleIcon />, path: ROUTE_PATH.POS },
  { text: 'Orders & Refunds', icon: <ReceiptLongIcon />, path: ROUTE_PATH.REFUNDS },
  { text: 'Inventory', icon: <InventoryIcon />, path: ROUTE_PATH.INVENTORY },
  { text: 'Promotions', icon: <CampaignIcon />, path: ROUTE_PATH.PROMOTIONS, requiredRoles: ['Owner', 'Manager'] },
  { text: 'Audit Logs', icon: <ManageHistoryIcon />, path: ROUTE_PATH.AUDIT_LOGS, requiredRoles: ['Owner', 'Manager'] },
  { text: 'Settings', icon: <SettingsIcon />, path: ROUTE_PATH.SETTINGS },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, handleDrawerToggle, drawerWidth, isCollapsed = false, onToggleCollapse }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);

  const handleLogout = () => {
    dispatch(logout());
  };

  const renderDrawerContent = (collapsed: boolean) => (
    <div className="h-full bg-white flex flex-col overflow-hidden">
      {/* Logo Sidebar */}
      <Box className="h-16 flex items-center justify-between px-4 border-b border-slate-100 shrink-0">
        {!collapsed ? (
          <>
            <div className="flex items-center gap-2.5 px-1 truncate">
              <img
                src={tfBrowserLogo}
                alt="ThriftFlow Logo"
                className="w-8 h-8 object-contain rounded-lg shrink-0 shadow-sm"
              />
              <Typography variant="h6" className="font-extrabold text-primary tracking-tight truncate">
                ThriftFlow
              </Typography>
            </div>
            {onToggleCollapse && (
              <IconButton
                onClick={onToggleCollapse}
                size="small"
                className="text-slate-400 hover:text-primary hover:bg-primary/10 shrink-0 ml-auto"
                title="Collapse Sidebar"
              >
                <ChevronLeftIcon />
              </IconButton>
            )}
          </>
        ) : (
          <div
            className="w-full flex items-center justify-center cursor-pointer py-1"
            onClick={onToggleCollapse}
            title="Expand Sidebar"
          >
            <img
              src={tfBrowserLogo}
              alt="ThriftFlow Logo"
              className="w-8 h-8 object-contain rounded-lg shadow-sm hover:scale-105 transition-transform"
            />
          </div>
        )}
      </Box>

      {/* Menu */}
      <List className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {MENU_ITEMS.map((item) => {
          if (item.requiredRoles && (!user || !item.requiredRoles.includes(user.role))) {
            return null;
          }
          return (
            <ListItem
              key={item.text}
              disablePadding
              sx={{
                display: 'block',
                position: 'relative',
                '&:has(a.active)::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 3,
                  height: '60%',
                  bgcolor: '#059669',
                  borderRadius: '0 3px 3px 0',
                },
              }}
            >
              <Tooltip title={item.text} placement="right" arrow disableHoverListener={!collapsed}>
                <ListItemButton
                  component={NavLink}
                  to={item.path}
                  onClick={handleDrawerToggle}
                  className="rounded-lg text-slate-600 transition-all"
                  sx={{
                    minHeight: 48,
                    justifyContent: collapsed ? 'center' : 'initial',
                    px: collapsed ? 1.5 : 2.5,
                    '&.active': {
                      bgcolor: 'rgba(5, 150, 105, 0.08)',
                      color: 'primary.main',
                      fontWeight: 700,
                      '& .MuiListItemIcon-root': { color: 'primary.main' },
                    },
                  }}
                >
                  <ListItemIcon
                    className="text-slate-500"
                    sx={{ minWidth: 0, mr: collapsed ? 0 : 2, justifyContent: 'center' }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={<span className="font-medium truncate">{item.text}</span>}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* Unified User Profile & Logout Bottom Section */}
      <Box className="p-3 border-t border-slate-100 bg-slate-50/50 shrink-0">
        {!collapsed ? (
          <Box className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                alt={user?.name || 'User'}
                className="bg-primary text-white w-9 h-9 font-bold text-sm shadow-sm shrink-0"
              >
                {user?.name?.[0] || 'G'}
              </Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <Typography variant="subtitle2" className="text-slate-800 font-bold leading-tight truncate text-sm">
                  {user?.name || 'Guest User'}
                </Typography>
                <div className="flex items-center mt-0.5">
                  <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold rounded bg-primary/10 text-primary uppercase tracking-wider">
                    {user?.role || 'User'}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100 w-full" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 font-semibold text-xs transition-all duration-150 cursor-pointer"
            >
              <LogoutIcon sx={{ fontSize: 16 }} />
              <span>Logout</span>
            </button>
          </Box>
        ) : (
          <Box className="flex flex-col items-center gap-2.5 py-1">
            <Tooltip title={`${user?.name || 'User'} (${user?.role || ''})`} placement="right">
              <Avatar
                alt={user?.name || 'User'}
                className="bg-primary text-white w-8 h-8 font-bold text-xs shadow-sm cursor-pointer"
              >
                {user?.name?.[0] || 'G'}
              </Avatar>
            </Tooltip>
            <Tooltip title="Logout" placement="right">
              <IconButton
                onClick={handleLogout}
                size="small"
                sx={{ color: '#ef4444', '&:hover': { bgcolor: '#fee2e2' } }}
              >
                <LogoutIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Box>

    </div>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 }, transition: 'width 0.2s ease' }}
    >
      {/* Mobile & Tablet Drawer (Temporary) */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // ช่วยให้ทำงานบนมือถือได้ลื่นขึ้น
          container: document.getElementById('root') // บังคับให้สร้างใน #root เพื่อให้ Tailwind (important: '#root') ทำงานได้
        }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 260, borderRight: 'none' },
          zIndex: 1200,
        }}
      >
        {renderDrawerContent(false)}
      </Drawer>

      {/* Desktop Drawer Permanent */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid #f1f5f9',
            transition: 'width 0.2s ease',
            overflowX: 'hidden'
          },
          zIndex: 1200,
        }}
        open
      >
        {renderDrawerContent(isCollapsed)}
      </Drawer>
    </Box>
  );
};

