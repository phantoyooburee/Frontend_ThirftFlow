import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setCredentials, logout } from '../store/slices/authSlice';

import { CustomButton, CustomTextField, StatCard } from '../components';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Chip, 
  Avatar, 
  Divider
} from '@mui/material';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import SettingsIcon from '@mui/icons-material/Settings';
import CodeIcon from '@mui/icons-material/Code';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AssignmentIcon from '@mui/icons-material/Assignment';

export const Dashboard = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleAuthToggle = () => {
    if (isAuthenticated) {
      dispatch(logout());
    } else {
      setLoading(true);
      setTimeout(() => {
        dispatch(
          setCredentials({
            user: { name: 'ThriftFlow Admin', email: 'admin@thriftflow.io', role: 'Administrator' },
            token: 'mock-jwt-token-xyz-123',
          })
        );
        setLoading(false);
      }, 600);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="max-w-6xl w-full bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden mt-4">
        
        {/* Header Section */}
        <div className="p-8 bg-gradient-to-r from-primary to-emerald-800 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2 bg-secondary text-primary font-bold rounded-lg shadow-md">TF</span>
              <Typography variant="h5" className="font-extrabold tracking-tight text-white m-0">
                Dashboard Overview
              </Typography>
            </div>
            <Typography variant="body2" className="text-emerald-100/80 mt-1">
              Reusable Components Showcase (MUI + Tailwind CSS)
            </Typography>
          </div>
          
          <Chip 
            label={isAuthenticated ? "Authenticated" : "Guest Mode"} 
            color={isAuthenticated ? "secondary" : "default"}
            icon={isAuthenticated ? <LockOpenIcon className="text-slate-900" /> : <LockIcon className="text-white" />}
            className={`${isAuthenticated ? 'bg-secondary text-slate-900 font-semibold' : 'bg-white/10 text-white'} px-2 py-1`}
          />
        </div>

        {/* Components Showcase Section */}
        <div className="p-8 bg-slate-100/95 text-slate-900 border-b border-white/10">
          <Typography variant="h6" className="font-bold mb-6 text-slate-800">
            Reusable Components Overview
          </Typography>
          
          {/* StatCards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard 
              title="Total Users" 
              value="1,245" 
              icon={<PeopleIcon />} 
              iconColorClass="text-primary" 
              iconBgClass="bg-primary/10" 
            />
            <StatCard 
              title="Monthly Revenue" 
              value="$45,200" 
              icon={<AttachMoneyIcon />} 
              iconColorClass="text-emerald-600" 
              iconBgClass="bg-emerald-500/10" 
            />
            <StatCard 
              title="Pending Tasks" 
              value="38" 
              icon={<AssignmentIcon />} 
              iconColorClass="text-amber-500" 
              iconBgClass="bg-amber-500/10" 
            />
          </div>

          {/* Form & Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-xl shadow-sm border border-slate-200">
              <CardContent className="p-6">
                <Typography variant="subtitle1" className="font-bold mb-4 text-slate-700">
                  CustomTextField Demo
                </Typography>
                <div className="space-y-4">
                  <CustomTextField 
                    label="Username" 
                    fullWidth 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                  <CustomTextField 
                    label="Password" 
                    type="password" 
                    fullWidth 
                    error={inputValue.length > 0 && inputValue.length < 4}
                    helperText={inputValue.length > 0 && inputValue.length < 4 ? "Password too short" : ""}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-sm border border-slate-200">
              <CardContent className="p-6">
                <Typography variant="subtitle1" className="font-bold mb-4 text-slate-700">
                  CustomButton Demo
                </Typography>
                <div className="flex flex-wrap gap-4">
                  <CustomButton variant="contained" color="primary">
                    Primary Button
                  </CustomButton>
                  <CustomButton variant="outlined" color="primary">
                    Outlined Button
                  </CustomButton>
                  <CustomButton variant="contained" color="secondary" className="text-slate-900">
                    Secondary Button
                  </CustomButton>
                  <CustomButton variant="contained" disabled>
                    Disabled
                  </CustomButton>
                  <CustomButton variant="contained" color="primary" fullWidth startIcon={<SettingsIcon />}>
                    Full Width with Icon
                  </CustomButton>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Redux Section */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-900 text-white">
          <Card className="bg-slate-800/40 border border-white/5 rounded-xl shadow-lg backdrop-blur text-white md:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <CodeIcon className="text-secondary" />
                <Typography variant="h6" className="font-bold text-white">
                  Redux State Test
                </Typography>
              </div>
              <Divider className="bg-white/10 mb-4" />
              
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="bg-secondary text-slate-900 font-bold">
                      {user?.name?.[0]}
                    </Avatar>
                    <div>
                      <Typography variant="subtitle1" className="font-semibold text-white">
                        {user?.name}
                      </Typography>
                      <Typography variant="body2" className="text-slate-400">
                        {user?.email}
                      </Typography>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-2 text-slate-400">
                  <Typography variant="body2">No active user session.</Typography>
                </div>
              )}

              <Box className="mt-6 flex justify-end">
                <CustomButton 
                  onClick={handleAuthToggle}
                  disabled={loading}
                  variant="contained" 
                  color={isAuthenticated ? "error" : "secondary"}
                  className={isAuthenticated ? "" : "text-slate-900"}
                >
                  {loading ? 'Processing...' : isAuthenticated ? 'Logout' : 'Mock Authentication'}
                </CustomButton>
              </Box>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
