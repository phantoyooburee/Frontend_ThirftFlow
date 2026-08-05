import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Paper } from '@mui/material';
import SecurityIcon from '@mui/icons-material/Security';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SettingsSystemDaydreamIcon from '@mui/icons-material/SettingsSystemDaydream';
import StorefrontIcon from '@mui/icons-material/Storefront';
import PolicyIcon from '@mui/icons-material/Policy';
import { AuthLogsTab } from './AuthLogsTab';
import { InventoryLogsTab } from './InventoryLogsTab';
import { RefundLogsTab } from './RefundLogsTab';
import { SystemActionLogsTab } from './SystemActionLogsTab';
import { POSShiftLogsTab } from './POSShiftLogsTab';
import { auditLogService } from '../../services/auditLogService';
import type { EmployeeSummaryDto } from '../../types/auth';
import { useAppSelector } from '../../store/hooks';

export const AuditLogsPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const isOwner = user?.role === 'Owner';

  const [activeTab, setActiveTab] = useState(0);
  const [employees, setEmployees] = useState<EmployeeSummaryDto[]>([]);

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const data = await auditLogService.getEmployees();
        setEmployees(data || []);
      } catch (err) {
        console.error('Failed to load employees for filters:', err);
      }
    };
    loadEmployees();
  }, []);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const tabsConfig = [
    ...(isOwner
      ? [
        {
          id: 'auth',
          label: 'Auth & Security',
          icon: <SecurityIcon className="mr-2 text-sky-600" />,
          content: <AuthLogsTab employees={employees} />,
        },
      ]
      : []),
    {
      id: 'inventory',
      label: 'Inventory Movements',
      icon: <Inventory2Icon className="mr-2 text-emerald-600" />,
      content: <InventoryLogsTab employees={employees} />,
    },
    {
      id: 'refunds',
      label: 'Refund Transactions',
      icon: <ReceiptLongIcon className="mr-2 text-amber-600" />,
      content: <RefundLogsTab employees={employees} />,
    },
    ...(isOwner
      ? [
        {
          id: 'system',
          label: 'System Operations',
          icon: <SettingsSystemDaydreamIcon className="mr-2 text-purple-600" />,
          content: <SystemActionLogsTab employees={employees} />,
        },
      ]
      : []),
    {
      id: 'posShift',
      label: 'POS Shift & Cash',
      icon: <StorefrontIcon className="mr-2 text-teal-600" />,
      content: <POSShiftLogsTab employees={employees} />,
    },
  ];

  const currentTabIndex = activeTab >= tabsConfig.length ? 0 : activeTab;

  return (
    <Box className="w-full max-w-7xl mx-auto space-y-6 pb-12">
      {/* Page Header */}
      <Box className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <Box>
          <Typography variant="h4" className="font-black text-slate-800 tracking-tight flex items-center gap-2.5">
            <PolicyIcon fontSize="large" className="text-primary" />
            System Audit Logs
          </Typography>
          <Typography variant="body1" className="text-slate-500 font-medium mt-1">
            Monitor system activities, employee operations, inventory movements, and security trails.
          </Typography>
        </Box>
      </Box>

      {/* Tabs Header */}
      <Paper className="mb-6 rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
        <Tabs
          value={currentTabIndex}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          className="border-b border-slate-200 px-4 pt-1.5"
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.9rem',
              py: 2,
              px: 3,
              color: '#64748B',
              transition: 'all 0.2s',
              minHeight: 48,
              '&:hover': { color: '#0F172A', bgcolor: '#F8FAFC' },
              '&.Mui-selected': { color: '#0F172A' },
            },
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: '3px 3px 0 0',
              bgcolor: 'primary.main',
            },
          }}
        >
          {tabsConfig.map((tab) => (
            <Tab
              key={tab.id}
              icon={tab.icon}
              iconPosition="start"
              label={tab.label}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Tab Contents */}
      <Box className="pt-2">
        {tabsConfig[currentTabIndex]?.content}
      </Box>
    </Box>
  );
};

