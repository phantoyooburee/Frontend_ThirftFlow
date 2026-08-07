import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, Typography, InputAdornment, IconButton, Link, Snackbar, Alert } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useAppDispatch } from '../store/hooks';
import { setCredentials } from '../store/slices/authSlice';
import { CustomButton, CustomTextField } from '../components';
import { ROUTE_PATH, API_PATH } from '../constant';
import api from '../services/api';
import type { LoginRequest, AuthResponse, ResultListReply } from '../types/auth';
import tfLogo from '../assets/TF.png';
export const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [loginId, setLoginId] = useState(''); // Email/Username
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  // States เก็บข้อผิดพลาดจาก Validatess
  const [loginIdError, setLoginIdError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const validateForm = () => {
    let isValid = true;

    // Validate Email or Username
    if (!loginId) {
      setLoginIdError('Email or Username is required.');
      isValid = false;
    } else if (loginId.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (loginId.length > 150) {
        setLoginIdError('Email length must not exceed 150 characters.');
        isValid = false;
      } else if (!emailRegex.test(loginId)) {
        setLoginIdError('Email format is incorrect.');
        isValid = false;
      } else {
        setLoginIdError('');
      }
    } else {
      const usernameRegex = /^[A-Za-z0-9._-]{3,50}$/;
      if (!usernameRegex.test(loginId)) {
        setLoginIdError('Username must be 3–50 chars using letters, numbers, dot, underscore, or hyphen.');
        isValid = false;
      } else {
        setLoginIdError('');
      }
    }

    // Validate Password 
    if (!password) {
      setPasswordError('Password is required.');
      isValid = false;
    } else {
      // RegExp ตาม Backend: ^[a-zA-Z0-9!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,}$
      const passwordRegex = /^[a-zA-Z0-9!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,}$/;
      if (!passwordRegex.test(password)) {
        setPasswordError('Password must be at least 8 characters and contain only letters, numbers, and special characters (!@#$%^&* etc.)');
        isValid = false;
      } else {
        setPasswordError('');
      }
    }

    return isValid;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();


    if (!validateForm()) return;

    setLoading(true);

    try {
      //ยิง API 
      const response = await api.post<ResultListReply<AuthResponse>>(API_PATH.AUTH.LOGIN, {
        username: loginId,
        password: password
      } as LoginRequest);

      // ดึงข้อมูลจาก Backend 
      console.log('Raw Login Response:', response.data);

      const payload = response.data.data;

      // จัดเรียงข้อมูลเพื่อเซ็ตลง Redux
      const firstName = payload.firstName || '';
      const lastName = payload.lastName || '';

      dispatch(
        setCredentials({
          user: {
            id: payload.id,
            username: payload.username,
            email: payload.email,
            name: `${firstName} ${lastName}`.trim(),
            role: payload.roleName || 'User',
            isFirstLogin: payload.isFirstLogin || false
          },
          token: payload.token || '',
        })
      );

      // พาไปหน้า Dashboard
      navigate(ROUTE_PATH.DASHBOARD);
    } catch (error: any) {
      console.error('Login error:', error);
      const rawData = error.response?.data?.data;
      const serverErrorMsg = typeof rawData === 'string'
        ? rawData
        : rawData?.errorDesc || rawData?.errorDescription || error.response?.data?.message || 'Invalid username or password.';
      setLoginIdError(serverErrorMsg);
      setPasswordError('Please check your credentials.');
      setSnackbar({ open: true, message: serverErrorMsg, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };


  return (
    // พื้นหลัง 
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-4">

      {/* Main Login Card Centered Floating Card */}
      <Card className="w-full max-w-md rounded-2xl shadow-xl border border-white/60 bg-white/90 backdrop-blur-sm">
        <CardContent className="p-8 sm:p-10">

          {/* Header & Branding */}
          <div className="flex flex-col items-center mb-8">
            <img src={tfLogo} alt="ThriftFlow Logo" className="w-32 h-32 object-contain rounded-2xl " />
            <Typography variant="h5" className="font-extrabold text-slate-800 tracking-tight">
              Welcome to ThriftFlow
            </Typography>
            <Typography variant="body2" className="text-slate-500 mt-1">
              Sign in to manage your operations
            </Typography>
          </div>

          {/* Form */}
          <form onSubmit={handleSignIn} className="space-y-5" noValidate>
            <CustomTextField
              label="Email or Username"
              type="text"
              fullWidth
              value={loginId}
              onChange={(e) => {
                setLoginId(e.target.value);
                if (loginIdError) setLoginIdError('');
              }}
              error={!!loginIdError}
              helperText={loginIdError}
              required
            />

            <div className="text-right">
              <CustomTextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                }}
                error={!!passwordError}
                helperText={passwordError}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Link href={ROUTE_PATH.FORGOT_PASSWORD} underline="hover" className="text-sm text-primary font-medium inline-block mt-2">
                Forgot password?
              </Link>
            </div>

            <CustomButton
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              disabled={loading}
              className="mt-4 py-3 text-base shadow-md hover:shadow-lg"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </CustomButton>
          </form>
        </CardContent>
      </Card>

      {/* Bottom-Right Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled" sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};
