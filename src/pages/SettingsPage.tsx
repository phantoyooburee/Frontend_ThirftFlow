import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Divider,
  Box,
  Avatar,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Select,
  MenuItem,
  Chip,
  Switch,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import KeyIcon from '@mui/icons-material/Key';
import LockResetIcon from '@mui/icons-material/LockReset';
import RefreshIcon from '@mui/icons-material/Refresh';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import StoreIcon from '@mui/icons-material/Store';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { CustomButton, CustomTextField } from '../components';
import {
  InviteEmployeeModal,
  ChangePasswordModal,
  ChangePinModal,
  ResetPinWithPasswordModal,
  ForceResetPinModal,
  BranchFormModal,
} from '../modals';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { fetchUserProfile } from '../store/slices/authSlice';
import { authService } from '../services/authService';
import { storeService } from '../services/storeService';
import type { EmployeeSummaryDto } from '../types/auth';
import type { BranchResponse, StoreProfileDto } from '../types/store';

export const SettingsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState(0);

  // Profile Edit State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Security Modals State
  const [isChangePassOpen, setChangePassOpen] = useState(false);
  const [isChangePinOpen, setChangePinOpen] = useState(false);
  const [isResetPinOpen, setResetPinOpen] = useState(false);

  // Staff Management State
  const [employees, setEmployees] = useState<EmployeeSummaryDto[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [staffError, setStaffError] = useState('');
  const [isInviteModalOpen, setInviteModalOpen] = useState(false);

  // Force Reset PIN Modal State
  const [forceResetEmp, setForceResetEmp] = useState<EmployeeSummaryDto | null>(null);

  // Store Profile State (Tab 1)
  const [storeProfileForm, setStoreProfileForm] = useState<StoreProfileDto>({
    storeName: '',
    address: '',
    phone: '',
    taxId: '',
    imageUrl: '',
    imageFile: null,
    receiptFooter: '',
  });
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [loadingStoreProfile, setLoadingStoreProfile] = useState(false);
  const [savingStoreProfile, setSavingStoreProfile] = useState(false);
  const [storeProfileSuccess, setStoreProfileSuccess] = useState('');
  const [storeProfileError, setStoreProfileError] = useState('');

  // Branches State (Tab 2)
  const [branches, setBranches] = useState<BranchResponse[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [branchesError, setBranchesError] = useState('');
  const [isBranchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchResponse | null>(null);

  const isOwner = user?.role === 'Owner';
  const canInvite = user?.role === 'Owner' || user?.role === 'Manager';

  const tabsConfig = [
    {
      id: 'profile',
      label: 'My Profile & Security',
      icon: <PersonOutlineOutlinedIcon className="mr-2 text-sky-600" />,
    },
    ...(isOwner
      ? [
        {
          id: 'store',
          label: 'Store Profile',
          icon: <StorefrontOutlinedIcon className="mr-2 text-emerald-600" />,
        },
      ]
      : []),
    ...(canInvite
      ? [
        {
          id: 'branches',
          label: 'Branches',
          icon: <AccountTreeOutlinedIcon className="mr-2 text-purple-600" />,
        },
        {
          id: 'staff',
          label: 'Staff Management',
          icon: <GroupOutlinedIcon className="mr-2 text-amber-600" />,
        },
      ]
      : []),
  ];

  const currentTabIndex = activeTab >= tabsConfig.length ? 0 : activeTab;
  const currentTabId = tabsConfig[currentTabIndex]?.id || 'profile';

  // Initialize First & Last name from user object
  useEffect(() => {
    if (user?.name) {
      const parts = user.name.trim().split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
    }
  }, [user]);

  // Fetch Store Profile
  const handleFetchStoreProfile = useCallback(async () => {
    setLoadingStoreProfile(true);
    setStoreProfileError('');
    try {
      const res = await storeService.getStoreProfile();
      if (res && res.data) {
        setStoreProfileForm({
          storeName: res.data.storeName || '',
          address: res.data.address || '',
          phone: res.data.phone || '',
          taxId: res.data.taxId || '',
          imageUrl: res.data.imageUrl || '',
          imageFile: null,
          receiptFooter: res.data.receiptFooter || '',
        });
        setLogoPreview(res.data.imageUrl || '');
      }
    } catch (err: any) {
      setStoreProfileError(err.response?.data?.message || 'Failed to load store profile.');
    } finally {
      setLoadingStoreProfile(false);
    }
  }, []);

  // Save Store Profile
  const handleSaveStoreProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStoreProfile(true);
    setStoreProfileSuccess('');
    setStoreProfileError('');
    try {
      const res = await storeService.updateStoreProfile(storeProfileForm);
      if (res.result?.isSuccess || res.result?.status === '200' || res.data) {
        setStoreProfileSuccess('Store profile updated successfully!');
        if (res.data) {
          setStoreProfileForm({
            storeName: res.data.storeName || '',
            address: res.data.address || '',
            phone: res.data.phone || '',
            taxId: res.data.taxId || '',
            imageUrl: res.data.imageUrl || '',
            imageFile: null,
            receiptFooter: res.data.receiptFooter || '',
          });
          setLogoPreview(res.data.imageUrl || '');
        }
      } else {
        setStoreProfileError(res.result?.message || 'Failed to update store profile.');
      }
    } catch (err: any) {
      setStoreProfileError(err.response?.data?.message || 'Error saving store profile.');
    } finally {
      setSavingStoreProfile(false);
    }
  };

  // Fetch Branches
  const handleFetchBranches = useCallback(async () => {
    setLoadingBranches(true);
    setBranchesError('');
    try {
      const res = await storeService.getAllBranches();
      if (res && res.data) {
        setBranches(res.data);
      }
    } catch (err: any) {
      setBranchesError(err.response?.data?.message || 'Failed to load branches.');
    } finally {
      setLoadingBranches(false);
    }
  }, []);

  // Toggle Branch Active
  const handleToggleBranch = async (id: number) => {
    try {
      await storeService.toggleBranchActive(id);
      handleFetchBranches();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to toggle branch status.');
    }
  };

  // Fetch Employees List
  const handleFetchEmployees = useCallback(async () => {
    if (!canInvite) return;
    setLoadingEmployees(true);
    setStaffError('');
    try {
      const res = await authService.getEmployees();
      if (res && res.data) {
        setEmployees(res.data);
      }
    } catch (err: any) {
      setStaffError(err.response?.data?.message || 'Failed to load employees list.');
    } finally {
      setLoadingEmployees(false);
    }
  }, [canInvite]);

  useEffect(() => {
    if (currentTabId === 'store' && isOwner) {
      handleFetchStoreProfile();
    } else if (currentTabId === 'branches' && canInvite) {
      handleFetchBranches();
    } else if (currentTabId === 'staff' && canInvite) {
      handleFetchEmployees();
    }
  }, [currentTabId, isOwner, canInvite, handleFetchEmployees, handleFetchStoreProfile, handleFetchBranches]);

  // Save Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError('First Name and Last Name are required.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await authService.updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      setProfileSuccess(typeof res?.data === 'string' ? res.data : 'Profile updated successfully!');
      // Refresh User Profile in Redux Store
      dispatch(fetchUserProfile());
    } catch (err: any) {
      const msg = err.response?.data?.data || err.response?.data?.message || 'Failed to update profile.';
      setProfileError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Change Role Handler
  const handleChangeRole = async (empId: number, newRoleId: number) => {
    try {
      await authService.changeRole(empId, { newRoleId });
      handleFetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || err.response?.data?.data || 'Failed to change employee role.');
    }
  };

  // Toggle Active Status Handler
  const handleToggleActive = async (empId: number) => {
    try {
      await authService.toggleActive(empId);
      handleFetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || err.response?.data?.data || 'Failed to update account status.');
    }
  };

  const mapRoleNameToId = (roleName?: string): number => {
    const r = (roleName || '').toLowerCase().trim();
    if (r === 'owner' || r === 'admin') return 1;
    if (r === 'manager') return 2;
    if (r === 'cashier') return 4;
    return 3; // Staff
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* Header */}
      <div>
        <Typography variant="h4" className="font-bold text-slate-800 flex items-center gap-2">
          <SettingsOutlinedIcon fontSize="large" className="text-primary" />
          Settings & Account Security
        </Typography>
        <Typography variant="body1" className="text-slate-500 mt-1">
          Manage your personal profile, account PIN, and team member permissions.
        </Typography>
      </div>

      {/* Tabs Bar */}
      <Paper className="mb-6 rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
        <Tabs
          value={currentTabIndex}
          onChange={(_, newVal) => setActiveTab(newVal)}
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
            <Tab key={tab.id} icon={tab.icon} iconPosition="start" label={tab.label} />
          ))}
        </Tabs>
      </Paper>

      {/* Tab 0: Profile & Security */}
      {currentTabId === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Profile Information */}
          <div className="md:col-span-5 space-y-6">
            <Card className="rounded-2xl shadow-sm border border-slate-200">
              <CardContent className="p-6">
                <Typography variant="h6" className="font-bold text-slate-800 mb-4">
                  Profile Information
                </Typography>

                <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6 text-center">
                  <Avatar sx={{ width: 72, height: 72, bgcolor: 'primary.main', fontSize: '1.75rem', fontWeight: 'bold', mb: 1.5 }}>
                    {user?.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Typography variant="subtitle1" className="font-bold text-slate-800">
                    {user?.name}
                  </Typography>
                  <Typography variant="body2" className="text-slate-500 mb-2">
                    {user?.email}
                  </Typography>
                  <Chip label={user?.role || 'User'} color="primary" size="small" sx={{ fontWeight: 800, borderRadius: 2 }} />
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  {profileSuccess && <Alert severity="success">{profileSuccess}</Alert>}
                  {profileError && <Alert severity="error">{profileError}</Alert>}

                  <CustomTextField
                    label="First Name"
                    fullWidth
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    disabled={isSavingProfile}
                  />

                  <CustomTextField
                    label="Last Name"
                    fullWidth
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    disabled={isSavingProfile}
                  />

                  <CustomButton
                    variant="contained"
                    color="primary"
                    type="submit"
                    fullWidth
                    disabled={isSavingProfile || !firstName || !lastName}
                  >
                    {isSavingProfile ? 'Saving...' : 'Save Profile'}
                  </CustomButton>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Security & PIN Settings */}
          <div className="md:col-span-7 space-y-6">
            <Card className="rounded-2xl shadow-sm border border-slate-200">
              <CardContent className="p-6 space-y-6">
                <div>
                  <Typography variant="h6" className="font-bold text-slate-800 flex items-center gap-2">
                    <SecurityIcon className="text-primary" /> Account Security & PIN
                  </Typography>
                  <Typography variant="body2" className="text-slate-500 mt-1">
                    Manage login password and your 4-6 digit POS verification PIN.
                  </Typography>
                </div>

                <Divider />

                {/* Change Password Item */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600 mt-0.5">
                      <KeyIcon />
                    </div>
                    <div>
                      <Typography variant="subtitle2" className="font-bold text-slate-800">
                        Change Login Password
                      </Typography>
                      <Typography variant="body2" className="text-slate-500">
                        Update your password regularly to protect your account.
                      </Typography>
                    </div>
                  </div>
                  <CustomButton
                    variant="outlined"
                    onClick={() => setChangePassOpen(true)}
                    sx={{
                      color: '#2363e1',
                      borderColor: '#2363e1',
                      minWidth: 190,
                      height: 44,
                      fontWeight: 800,
                      borderRadius: 2,
                      borderWidth: 2,
                      '&:hover': {
                        borderWidth: 2,
                        borderColor: '#4f79ceff',
                        bgcolor: 'rgba(35, 99, 225, 0.04)'
                      }
                    }}
                  >
                    Change Password
                  </CustomButton>
                </div>

                {/* Change PIN Item */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600 mt-0.5">
                      <VpnKeyIcon />
                    </div>
                    <div>
                      <Typography variant="subtitle2" className="font-bold text-slate-800">
                        Change Security PIN
                      </Typography>
                      <Typography variant="body2" className="text-slate-500">
                        Update your 4-6 digit PIN used for POS authorizations and overrides.
                      </Typography>
                    </div>
                  </div>
                  <CustomButton
                    variant="outlined"
                    color="success"
                    onClick={() => setChangePinOpen(true)}
                    sx={{ minWidth: 190, height: 44, fontWeight: 800, borderRadius: 2, borderWidth: 2, '&:hover': { borderWidth: 2 } }}
                  >
                    Change PIN
                  </CustomButton>
                </div>

                {/* Reset PIN via Password Item */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-amber-100 text-amber-600 mt-0.5">
                      <LockResetIcon />
                    </div>
                    <div>
                      <Typography variant="subtitle2" className="font-bold text-slate-800">
                        Forgot PIN? Reset via Password
                      </Typography>
                      <Typography variant="body2" className="text-slate-500">
                        If you forgot your PIN, use your account password to generate a new PIN.
                      </Typography>
                    </div>
                  </div>
                  <CustomButton
                    variant="outlined"
                    color="warning"
                    onClick={() => setResetPinOpen(true)}
                    sx={{ minWidth: 190, height: 44, fontWeight: 800, borderRadius: 2, borderWidth: 2, '&:hover': { borderWidth: 2 } }}
                  >
                    Reset PIN
                  </CustomButton>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 1: Store Profile */}
      {currentTabId === 'store' && isOwner && (
        <Card className="rounded-2xl shadow-sm border border-slate-200">
          <CardContent className="p-6 md:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <Typography variant="h6" className="font-bold text-slate-800 flex items-center gap-2">
                  <StorefrontOutlinedIcon className="text-primary" /> Store Profile
                </Typography>
                <Typography variant="body2" className="text-slate-500 mt-1">
                  Manage business information, receipt footer, and contact address for your store.
                </Typography>
              </div>
            </div>

            <Divider />

            {loadingStoreProfile ? (
              <div className="flex justify-center py-12">
                <CircularProgress />
              </div>
            ) : (
              <form onSubmit={handleSaveStoreProfile} className="space-y-5 max-w-3xl">
                {storeProfileSuccess && <Alert severity="success" sx={{ borderRadius: 2 }}>{storeProfileSuccess}</Alert>}
                {storeProfileError && <Alert severity="error" sx={{ borderRadius: 2 }}>{storeProfileError}</Alert>}

                {/* Store Logo Upload Block */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 2.5, borderRadius: 2, border: '1px dashed #e2e8f0', bgcolor: '#f8fafc' }}>
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      borderRadius: 2,
                      overflow: 'hidden',
                      bgcolor: '#e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid #cbd5e1',
                      flexShrink: 0,
                    }}
                  >
                    {logoPreview ? (
                      <img src={logoPreview} alt="Store Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <StoreIcon sx={{ fontSize: 36, color: '#64748b' }} />
                    )}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                      Store Logo
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                      Displayed on receipts, PDF export reports, and invoices. (PNG/JPG up to 2MB)
                    </Typography>
                    <label>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setStoreProfileForm({ ...storeProfileForm, imageFile: file });
                            setLogoPreview(URL.createObjectURL(file));
                          }
                        }}
                      />
                      <CustomButton
                        component="span"
                        variant="outlined"
                        size="small"
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
                      >
                        Choose Logo Image
                      </CustomButton>
                    </label>
                    {storeProfileForm.imageFile && (
                      <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 600, ml: 1.5 }}>
                        ✓ {storeProfileForm.imageFile.name} selected
                      </Typography>
                    )}
                  </Box>
                </Box>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <CustomTextField
                    label="Store Name *"
                    fullWidth
                    required
                    value={storeProfileForm.storeName}
                    onChange={(e: any) => setStoreProfileForm({ ...storeProfileForm, storeName: e.target.value })}
                    disabled={savingStoreProfile}
                    placeholder="e.g. ThriftFlow Vintage Store"
                  />

                  <CustomTextField
                    label="Tax ID"
                    fullWidth
                    value={storeProfileForm.taxId || ''}
                    onChange={(e: any) => setStoreProfileForm({ ...storeProfileForm, taxId: e.target.value })}
                    disabled={savingStoreProfile}
                    placeholder="e.g. 0105558000000"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <CustomTextField
                    label="Phone Number"
                    fullWidth
                    value={storeProfileForm.phone || ''}
                    onChange={(e: any) => setStoreProfileForm({ ...storeProfileForm, phone: e.target.value })}
                    disabled={savingStoreProfile}
                    placeholder="e.g. 02-123-4567, 081-234-5678"
                  />

                  <CustomTextField
                    label="Receipt Footer Notice"
                    fullWidth
                    value={storeProfileForm.receiptFooter || ''}
                    onChange={(e: any) => setStoreProfileForm({ ...storeProfileForm, receiptFooter: e.target.value })}
                    disabled={savingStoreProfile}
                    placeholder="e.g. Thank you for shopping with us! No refunds after 7 days."
                  />
                </div>

                <CustomTextField
                  label="Address"
                  fullWidth
                  multiline
                  rows={3}
                  value={storeProfileForm.address || ''}
                  onChange={(e: any) => setStoreProfileForm({ ...storeProfileForm, address: e.target.value })}
                  disabled={savingStoreProfile}
                  placeholder="e.g. 123 Sukhumvit Road, Khlong Toei, Bangkok 10110"
                />

                <div className="pt-2 flex justify-end">
                  <CustomButton
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={savingStoreProfile || !storeProfileForm.storeName.trim()}
                    sx={{ px: 4, height: 44, fontWeight: 700, borderRadius: 2 }}
                  >
                    {savingStoreProfile ? 'Saving...' : 'Save Changes'}
                  </CustomButton>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Branches Management */}
      {currentTabId === 'branches' && canInvite && (
        <Card className="rounded-2xl shadow-sm border border-slate-200">
          <CardContent className="p-6 md:p-8 space-y-6">
            <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <Typography variant="h6" className="font-bold text-slate-800 flex items-center gap-2">
                  <AccountTreeOutlinedIcon className="text-primary" /> Branches
                </Typography>
                <Typography variant="body2" className="text-slate-500 mt-1">
                  Manage all store locations, toggle branch availability, or add new retail outlets.
                </Typography>
              </div>
              <CustomButton
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditingBranch(null);
                  setBranchModalOpen(true);
                }}
                sx={{ px: 3, height: 44, fontWeight: 700, borderRadius: 2, whiteSpace: 'nowrap' }}
              >
                Add Branch
              </CustomButton>
            </Box>

            <Divider />

            {branchesError && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {branchesError}
              </Alert>
            )}

            {loadingBranches ? (
              <div className="flex justify-center py-12">
                <CircularProgress />
              </div>
            ) : (
              <TableContainer component={Paper} elevation={0} className="border border-slate-200 rounded-xl overflow-hidden">
                <Table sx={{ minWidth: 650 }}>
                  <TableHead className="bg-slate-50">
                    <TableRow>
                      <TableCell className="font-bold text-slate-700">ID / Branch Name</TableCell>
                      <TableCell className="font-bold text-slate-700">Location Details</TableCell>
                      <TableCell className="font-bold text-slate-700">Status</TableCell>
                      <TableCell align="right" className="font-bold text-slate-700">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {branches.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" className="py-12 text-slate-400">
                          No branches found. Click "+ Add Branch" to add your first store location.
                        </TableCell>
                      </TableRow>
                    ) : (
                      branches.map((b) => (
                        <TableRow key={b.id} className="hover:bg-slate-50/80 transition-colors">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                                <StoreIcon />
                              </div>
                              <div>
                                <Typography variant="subtitle2" className="font-bold text-slate-800">
                                  {b.branchName}
                                </Typography>
                                <Typography variant="caption" className="text-slate-400 font-mono">
                                  Branch ID: #{b.id}
                                </Typography>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-slate-600 max-w-md">
                              <LocationOnIcon fontSize="small" className="text-slate-400 flex-shrink-0" />
                              <span className="truncate">
                                {b.locationDetails || <span className="text-slate-300 italic">No location specified</span>}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={b.isActive ? 'Active' : 'Inactive'}
                              color={b.isActive ? 'success' : 'default'}
                              size="small"
                              sx={{ fontWeight: 700, borderRadius: 2 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <div className="flex items-center justify-end gap-2">
                              <Tooltip title="Toggle Status">
                                <Switch
                                  size="small"
                                  checked={b.isActive}
                                  onChange={() => handleToggleBranch(b.id)}
                                  color="success"
                                />
                              </Tooltip>
                              <Tooltip title="Edit Branch Details">
                                <IconButton
                                  size="small"
                                  onClick={() => {
                                    setEditingBranch(b);
                                    setBranchModalOpen(true);
                                  }}
                                  className="text-blue-600 hover:bg-blue-50"
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Staff Management */}
      {currentTabId === 'staff' && canInvite && (
        <Card className="rounded-2xl shadow-sm border border-slate-200">
          <CardContent className="p-6 space-y-6">
            <Box className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <Typography variant="h6" className="font-bold text-slate-800 flex items-center gap-2">
                  <GroupOutlinedIcon className="text-primary" /> Team Members & Roles
                </Typography>
                <Typography variant="body2" className="text-slate-500 mt-1">
                  Manage staff roles, account status, and perform emergency PIN resets.
                </Typography>
              </div>

              <div className="flex items-center gap-2">
                <Tooltip title="Refresh List">
                  <IconButton onClick={handleFetchEmployees} disabled={loadingEmployees}>
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
                <CustomButton
                  variant="contained"
                  color="primary"
                  startIcon={<GroupAddOutlinedIcon />}
                  onClick={() => setInviteModalOpen(true)}
                >
                  Invite Employee
                </CustomButton>
              </div>
            </Box>

            {staffError && <Alert severity="error">{staffError}</Alert>}

            {loadingEmployees ? (
              <Box className="flex justify-center items-center py-12">
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer component={Paper} elevation={0} className="border border-slate-200 rounded-xl overflow-x-auto" sx={{ maxWidth: '100%' }}>
                <Table sx={{ minWidth: 680 }}>
                  <TableHead className="bg-slate-50">
                    <TableRow>
                      <TableCell className="font-bold text-slate-700">Employee</TableCell>
                      <TableCell className="font-bold text-slate-700">Role</TableCell>
                      <TableCell className="font-bold text-slate-700">Status</TableCell>
                      <TableCell align="right" className="font-bold text-slate-700">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employees.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" className="py-8 text-slate-400">
                          No employees found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      employees.map((emp) => {
                        const isSelf = emp.id === user?.id;
                        const myRoleId = mapRoleNameToId(user?.role);
                        const targetRoleId = mapRoleNameToId(emp.roleName);
                        const canManageTarget = myRoleId === 1 ? true : (myRoleId < targetRoleId);

                        return (
                          <TableRow key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 'bold' }}>
                                  {emp.firstName?.charAt(0) || emp.email?.charAt(0) || 'U'}
                                </Avatar>
                                <div>
                                  <Typography variant="subtitle2" className="font-bold text-slate-800">
                                    {emp.firstName} {emp.lastName}
                                    {isSelf && <Chip label="You" size="small" color="info" sx={{ ml: 1, height: 20, fontSize: '0.7rem', fontWeight: 800 }} />}
                                  </Typography>
                                  <Typography variant="body2" className="text-slate-400">
                                    {emp.email}
                                  </Typography>
                                </div>
                              </div>
                            </TableCell>

                            {/* Role Column */}
                            <TableCell>
                              <Select
                                size="small"
                                value={mapRoleNameToId(emp.roleName)}
                                onChange={(e) => handleChangeRole(emp.id, Number(e.target.value))}
                                disabled={isSelf || !canManageTarget}
                                sx={{ minWidth: 130, borderRadius: 2, fontWeight: 700 }}
                              >
                                <MenuItem value={1} disabled={myRoleId > 1}>Owner</MenuItem>
                                <MenuItem value={2} disabled={myRoleId > 1}>Manager</MenuItem>
                                <MenuItem value={3}>Staff</MenuItem>
                                <MenuItem value={4}>Cashier</MenuItem>
                              </Select>
                            </TableCell>

                            {/* Status Column */}
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Switch
                                  size="small"
                                  checked={emp.isActive}
                                  onChange={() => handleToggleActive(emp.id)}
                                  disabled={isSelf || !canManageTarget}
                                  color="success"
                                />
                                <Chip
                                  label={emp.isActive ? 'Active' : 'Inactive'}
                                  color={emp.isActive ? 'success' : 'default'}
                                  size="small"
                                  sx={{ fontWeight: 800, borderRadius: 2 }}
                                />
                              </div>
                            </TableCell>

                            {/* Actions Column */}
                            <TableCell align="right">
                              <Tooltip title={!canManageTarget && !isSelf ? "Managers can only manage roles lower than themselves" : ""}>
                                <span>
                                  <CustomButton
                                    size="small"
                                    variant="outlined"
                                    color="error"
                                    onClick={() => setForceResetEmp(emp)}
                                    disabled={!canManageTarget && !isSelf}
                                  >
                                    Force Reset PIN
                                  </CustomButton>
                                </span>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <InviteEmployeeModal open={isInviteModalOpen} onClose={() => { setInviteModalOpen(false); handleFetchEmployees(); }} />
      <ChangePasswordModal open={isChangePassOpen} onClose={() => setChangePassOpen(false)} />
      <ChangePinModal open={isChangePinOpen} onClose={() => setChangePinOpen(false)} />
      <ResetPinWithPasswordModal open={isResetPinOpen} onClose={() => setResetPinOpen(false)} />
      <ForceResetPinModal
        open={!!forceResetEmp}
        onClose={() => setForceResetEmp(null)}
        employeeId={forceResetEmp?.id || null}
        employeeName={forceResetEmp ? `${forceResetEmp.firstName} ${forceResetEmp.lastName}` : ''}
      />
      <BranchFormModal
        open={isBranchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        onSuccess={() => {
          handleFetchBranches();
        }}
        branch={editingBranch}
      />
    </div>
  );
};
