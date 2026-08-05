import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, IconButton, Typography, Box, Badge, Popover, List, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';

import MenuIcon from '@mui/icons-material/Menu';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CloseIcon from '@mui/icons-material/Close';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';



import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { dashboardService } from '../services/dashboardService';
import { salesHistoryService } from '../services/salesHistoryService';


export interface TopNavbarProps {
  handleDrawerToggle: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  drawerWidth: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ handleDrawerToggle, drawerWidth }) => {
  const { user } = useAppSelector((state) => state.auth);
  const location = useLocation();
  const navigate = useNavigate();

  const [pendingSlips, setPendingSlips] = useState<number>(0);
  const [lowStockCount, setLowStockCount] = useState<number>(0);
  const [dismissedSlips, setDismissedSlips] = useState<boolean>(() => localStorage.getItem('tf_noti_dismissed_slips') === 'true');
  const [dismissedStock, setDismissedStock] = useState<boolean>(() => localStorage.getItem('tf_noti_dismissed_stock') === 'true');
  const [readSlips, setReadSlips] = useState<boolean>(() => localStorage.getItem('tf_noti_read_slips') === 'true');
  const [readStock, setReadStock] = useState<boolean>(() => localStorage.getItem('tf_noti_read_stock') === 'true');
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  useEffect(() => {
    localStorage.setItem('tf_noti_dismissed_slips', String(dismissedSlips));
    localStorage.setItem('tf_noti_dismissed_stock', String(dismissedStock));
    localStorage.setItem('tf_noti_read_slips', String(readSlips));
    localStorage.setItem('tf_noti_read_stock', String(readStock));
  }, [dismissedSlips, dismissedStock, readSlips, readStock]);

  // Fetch alerts count
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const canManageAll = user?.role === 'Manager' || user?.role === 'Owner';
        const [summaryRes, salesRes] = await Promise.all([
          dashboardService.getSummary().catch(() => null),
          salesHistoryService
            .getSalesHistory({
              paymentMethod: 'TRANSFER',
              status: 'COMPLETED',
              page: 1,
              pageSize: 50,
              ...(canManageAll ? {} : { employeeId: user?.id }),
            })
            .catch(() => null),
        ]);

        let slipsCount = summaryRes?.data?.pendingSlipsCount || 0;
        if (salesRes?.data?.items) {
          const missingSlips = salesRes.data.items.filter((o) => !o.paymentSlipUrl);
          slipsCount = Math.max(slipsCount, missingSlips.length);
        }
        setPendingSlips(slipsCount);

        const lastSlipsCount = Number(localStorage.getItem('tf_noti_slips_last_count') || 0);
        if (slipsCount > lastSlipsCount && slipsCount > 0) {
          setReadSlips(false);
          setDismissedSlips(false);
        } else if (slipsCount === 0) {
          setReadSlips(false);
          setDismissedSlips(false);
        }
        localStorage.setItem('tf_noti_slips_last_count', String(slipsCount));

        if (summaryRes?.data) {
          const stockCount = summaryRes.data.lowStockItemsCount || 0;
          setLowStockCount(stockCount);

          const lastStockCount = Number(localStorage.getItem('tf_noti_stock_last_count') || 0);
          if (stockCount > lastStockCount && stockCount > 0) {
            setReadStock(false);
            setDismissedStock(false);
          } else if (stockCount === 0) {
            setReadStock(false);
            setDismissedStock(false);
          }
          localStorage.setItem('tf_noti_stock_last_count', String(stockCount));
        }
      } catch (err) {
        // silent fail on topbar
      }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [location.pathname, user?.role, user?.id]);


  // Determine page title from path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/pos')) return 'POS Terminal';
    if (path.includes('/inventory')) return 'Inventory Management';
    if (path.includes('/orders') || path.includes('/refunds')) return 'Orders & Refunds';
    if (path.includes('/promotions')) return 'Promotions & Discounts';
    if (path.includes('/audit')) return 'Audit Logs';
    if (path.includes('/settings')) return 'Store Settings';
    return 'Dashboard Overview';
  };

  const activeSlipsCount = (dismissedSlips || readSlips) ? 0 : pendingSlips;
  const activeStockCount = (dismissedStock || readStock) ? 0 : lowStockCount;
  const totalNotifications = activeSlipsCount + activeStockCount;

  const visibleSlips = !dismissedSlips && pendingSlips > 0;
  const visibleStock = !dismissedStock && lowStockCount > 0;
  const hasVisibleItems = visibleSlips || visibleStock;



  const handleOpenNotifications = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseNotifications = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      className="bg-white shadow-sm border-b border-slate-100"
      sx={{
        width: { lg: `calc(100% - ${drawerWidth}px)` },
        ml: { lg: `${drawerWidth}px` },
        zIndex: 1000,
        transition: 'width 0.2s ease, margin-left 0.2s ease',
      }}
    >
      <Toolbar className="flex justify-between items-center h-16 px-4 sm:px-6">
        {/* Left Side: Hamburger Menu + Clean Breadcrumb + Real-time Clock */}
        <div className="flex items-center gap-3 sm:gap-4">
          <IconButton
            aria-label="open drawer"
            edge="start"
            onClick={(e) => {
              e.currentTarget.blur();
              handleDrawerToggle(e);
            }}
            sx={{ mr: 0, display: { lg: 'none' }, color: 'primary.main' }}
          >
            <MenuIcon />
          </IconButton>

          <div className="flex items-center gap-2">
            <Typography variant="body2" className="text-slate-400 font-medium hidden sm:inline">
              ThriftFlow <span className="mx-1">/</span>
            </Typography>
            <Typography variant="subtitle1" className="text-slate-800 font-extrabold tracking-tight">
              {getPageTitle()}
            </Typography>
          </div>
        </div>

        {/* Right Side: Role-Tailored Smart Notification Bell */}
        <div className="flex items-center gap-3">
          <IconButton
            onClick={handleOpenNotifications}
            sx={{
              bgcolor: totalNotifications > 0 ? 'rgba(239, 68, 68, 0.08)' : 'slate.50',
              border: '1px solid',
              borderColor: totalNotifications > 0 ? 'rgba(239, 68, 68, 0.2)' : '#e2e8f0',
              color: totalNotifications > 0 ? '#ef4444' : '#64748b',
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: totalNotifications > 0 ? 'rgba(239, 68, 68, 0.15)' : '#f1f5f9',
              },
            }}
          >
            <Badge badgeContent={totalNotifications} color="error" max={99}>
              <NotificationsOutlinedIcon />
            </Badge>
          </IconButton>

          <Popover
            open={open}
            anchorEl={anchorEl}
            onClose={handleCloseNotifications}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1.5,
                  width: 360,
                  borderRadius: 3,
                  boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                  border: '1px solid #f1f5f9',
                },
              },
            }}

          >
            <Box sx={{ p: 2, borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  Notifications ({totalNotifications})
                </Typography>
                {totalNotifications > 0 && (
                  <Tooltip title="Mark all as read">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setReadSlips(true);
                        setReadStock(true);

                      }}
                      sx={{ color: '#059669', p: 0.5, '&:hover': { bgcolor: '#ecfdf5' } }}
                    >
                      <DoneAllIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Role: {user?.role || 'User'}
              </Typography>
            </Box>

            <List disablePadding>
              {!hasVisibleItems ? (
                <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>All clear — no pending alerts!</Typography>
                  {(dismissedSlips || dismissedStock) && (
                    <Typography
                      variant="caption"
                      onClick={() => {
                        setDismissedSlips(false);
                        setDismissedStock(false);
                        setReadSlips(false);
                        setReadStock(false);
                      }}
                      sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
                    >
                      Show dismissed alerts
                    </Typography>
                  )}
                </Box>
              ) : (
                <>
                  {!dismissedSlips && pendingSlips > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #f8fafc', bgcolor: readSlips ? '#f8fafc' : 'transparent', '&:hover': { bgcolor: '#f1f5f9' } }}>
                      <ListItemButton
                        onClick={() => {
                          handleCloseNotifications();
                          navigate('/refunds');
                        }}
                        sx={{ py: 1.5, flex: 1 }}
                      >
                        <ListItemIcon sx={{ minWidth: 40, color: readSlips ? '#94a3b8' : '#f59e0b' }}>
                          <WarningAmberIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 700, color: readSlips ? '#64748b' : '#b45309' }}>
                              {pendingSlips} Transfer orders pending slip
                            </Typography>
                          }
                          secondary="Click to inspect and attach payment slip"
                        />
                      </ListItemButton>
                      <Tooltip title={readSlips ? 'Mark as unread' : 'Mark read (clear badge)'}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setReadSlips(!readSlips);
                          }}
                          sx={{ mr: 0.5, color: readSlips ? '#10b981' : '#64748b', '&:hover': { color: '#059669', bgcolor: '#ecfdf5' } }}
                        >
                          {readSlips ? <CheckCircleIcon sx={{ fontSize: 18 }} /> : <RadioButtonUncheckedIcon sx={{ fontSize: 18 }} />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove alert">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDismissedSlips(true);
                          }}
                          sx={{ mr: 1.5, color: 'text.disabled', '&:hover': { color: '#ef4444', bgcolor: '#fee2e2' } }}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}

                  {!dismissedStock && lowStockCount > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: readStock ? '#f8fafc' : 'transparent', '&:hover': { bgcolor: '#f1f5f9' } }}>
                      <ListItemButton
                        onClick={() => {
                          handleCloseNotifications();
                          navigate('/inventory');
                        }}
                        sx={{ py: 1.5, flex: 1 }}
                      >
                        <ListItemIcon sx={{ minWidth: 40, color: readStock ? '#94a3b8' : '#ef4444' }}>
                          <Inventory2OutlinedIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body2" sx={{ fontWeight: 700, color: readStock ? '#64748b' : '#dc2626' }}>
                              {lowStockCount} Items low stock / deadstock
                            </Typography>
                          }
                          secondary="Click to view inventory alerts"
                        />
                      </ListItemButton>
                      <Tooltip title={readStock ? 'Mark as unread' : 'Mark read (clear badge)'}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setReadStock(!readStock);
                          }}
                          sx={{ mr: 0.5, color: readStock ? '#10b981' : '#64748b', '&:hover': { color: '#059669', bgcolor: '#ecfdf5' } }}
                        >
                          {readStock ? <CheckCircleIcon sx={{ fontSize: 18 }} /> : <RadioButtonUncheckedIcon sx={{ fontSize: 18 }} />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove alert">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDismissedStock(true);
                          }}
                          sx={{ mr: 1.5, color: 'text.disabled', '&:hover': { color: '#ef4444', bgcolor: '#fee2e2' } }}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                </>
              )}
            </List>


          </Popover>
        </div>
      </Toolbar>
    </AppBar>
  );
};

