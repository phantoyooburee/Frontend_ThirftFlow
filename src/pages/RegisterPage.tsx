import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, Typography, CircularProgress, Link, Box, InputAdornment, IconButton, Snackbar, Alert } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { CustomButton, CustomTextField } from '../components';
import { ROUTE_PATH, API_PATH } from '../constant';
import api from '../services/api';
import type { RegisterRequest, ResultListReply } from '../types/auth';
import tfLogo from '../assets/TF.png';
// DEVELOPER MODE: เปลี่ยนเป็น false เพื่อเชื่อมระบบจริง 

const DEVELOPER_MODE = false;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token');

  // UI States
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [emailDisabled, setEmailDisabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  // Password Visibilities
  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    managerPin: '',
  });

  // Form Errors
  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
  });

  // API Check Logic 
  const checkSystemStatus = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      if (tokenFromUrl) {
        const response = await api.get(API_PATH.AUTH.INVITATION(tokenFromUrl));
        // รองรับกรณีที่ห่อข้อมูลใน { data: { email: '...' } }
        const payload = response.data.data ? response.data.data : response.data;

        setFormData(prev => ({ ...prev, email: payload.email || payload.Email || '' }));
        setEmailDisabled(true);
        setShowForm(true);
      }
      else {
        const response = await api.get(API_PATH.AUTH.SYSTEM_STATUS);
        // รองรับกรณีที่ห่อข้อมูลใน { data: { isInitialized: ... } }
        const payload = response.data.data ? response.data.data : response.data;
        const isInitialized = payload.isInitialized !== undefined ? payload.isInitialized : payload.IsInitialized;

        if (isInitialized === false) {
          setShowForm(true);
          setEmailDisabled(false);
        } else {
          setShowForm(false);
          setErrorMessage('System is already initialized. Please request an invitation link from your manager.');
        }
      }
    } catch (error: any) {
      setShowForm(false);

      // ดึงข้อความ Error 
      const rawMsg = error.response?.data?.data || error.response?.data?.message;
      const serverMsg = typeof rawMsg === 'string' ? rawMsg : null;

      setErrorMessage(
        serverMsg || (tokenFromUrl
          ? 'Invalid or expired invitation token.'
          : 'Failed to connect to the server or system is already initialized.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkSystemStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenFromUrl]);

  // Validation Logic 
  const validateForm = () => {
    let isValid = true;
    const newErrors = { firstName: '', lastName: '', username: '', email: '', password: '' };

    if (!formData.firstName.trim()) { newErrors.firstName = 'First Name is required.'; isValid = false; }
    if (!formData.lastName.trim()) { newErrors.lastName = 'Last Name is required.'; isValid = false; }

    const usernameRegex = /^[A-Za-z0-9._-]{3,50}$/;
    if (!usernameRegex.test(formData.username)) {
      newErrors.username = 'Username must be 3–50 chars (letters, numbers, dot, _, -).';
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required.';
      isValid = false;
    } else if (formData.email.length > 150) {
      newErrors.email = 'Email length must not exceed 150 characters.';
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Email format is incorrect.';
      isValid = false;
    }

    const passwordRegex = /^[a-zA-Z0-9!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,}$/;
    if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Min 8 chars with only letters, numbers, and special chars.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  //  Form Handlers 
  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    // Clear error for this field when typing
    if (field in errors && errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      // จับคู่ Mapping ชื่อตัวแปรจากหน้าเว็บ ให้ตรงกับ DTO Backend 
      const payload: RegisterRequest = {
        invitationToken: tokenFromUrl || null,
        email: formData.email,
        username: formData.username,
        password: formData.password,
        pin: formData.managerPin || undefined, // แมปให้ตรงกับ DTO
        firstName: formData.firstName,
        lastName: formData.lastName
      };

      await api.post<ResultListReply<any>>(API_PATH.AUTH.REGISTER, payload);
      navigate(ROUTE_PATH.LOGIN);
    } catch (error: any) {
      console.error(error);

      // ดึงข้อความ Error เฉพาะเจาะจงส่งมาใน reply.Data
      const rawData = error.response?.data?.data;
      const serverMsg = typeof rawData === 'string'
        ? rawData
        : rawData?.errorDesc || rawData?.errorDescription || error.response?.data?.message || 'Registration failed. Please check the backend connection.';

      if (DEVELOPER_MODE) {
        setTimeout(() => navigate(ROUTE_PATH.LOGIN), 800);
      } else {
        setSnackbar({ open: true, message: serverMsg, severity: 'error' });

        // ── Highlight fields based on server error message ──
        const msgLower = serverMsg.toLowerCase();
        const isUsernameError = msgLower.includes('username');


        if (isUsernameError) {
          setErrors(prev => ({
            ...prev,
            ...(isUsernameError ? { username: serverMsg } : {})
          }));
        }

        setIsSubmitting(false);
      }
    }
  };

  // Developer Mode Mock Functions 
  const simulateNoOwner = () => { setIsLoading(false); setShowForm(true); setEmailDisabled(false); setErrorMessage(''); setFormData(p => ({ ...p, email: '' })); };
  const simulateHasOwner = () => { setIsLoading(false); setShowForm(false); setEmailDisabled(false); setErrorMessage('System is already initialized. Please request an invitation link from your manager.'); };
  const simulateValidToken = () => { setIsLoading(false); setShowForm(true); setEmailDisabled(true); setErrorMessage(''); setFormData(p => ({ ...p, email: 'invited@thriftflow.io' })); };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-4">

      {DEVELOPER_MODE && (
        <Box className="fixed top-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-2xl border border-amber-300 z-50 flex flex-col gap-3">
          <Typography variant="caption" className="font-bold text-amber-700 uppercase tracking-widest text-center">Developer Mode</Typography>
          <CustomButton size="small" variant="outlined" color="primary" onClick={simulateNoOwner}>Mock: No Owner</CustomButton>
          <CustomButton size="small" variant="outlined" color="error" onClick={simulateHasOwner}>Mock: Has Owner</CustomButton>
          <CustomButton size="small" variant="contained" color="secondary" className="text-slate-900" onClick={simulateValidToken}>Mock: Valid Token</CustomButton>
        </Box>
      )}

      <Card className="w-full max-w-2xl rounded-2xl shadow-xl border border-white/60 bg-white/90 backdrop-blur-sm relative overflow-visible">
        <CardContent className="p-8 sm:p-10">

          <div className="flex flex-col items-center mb-8">
            <img src={tfLogo} alt="ThriftFlow Logo" className="w-32 h-32 object-contain rounded-2xl " />
            <Typography variant="h5" className="font-extrabold text-slate-800 tracking-tight">Create an Account</Typography>
            <Typography variant="body2" className="text-slate-500 mt-1">
              Join ThriftFlow to manage your operations seamlessly
            </Typography>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <CircularProgress color="primary" />
              <Typography variant="body2" className="text-slate-500">Connecting to server...</Typography>
            </div>
          ) : (
            <>
              {showForm ? (
                <form onSubmit={handleRegister} className="space-y-6" noValidate>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <CustomTextField
                      label="First Name" fullWidth required
                      value={formData.firstName} onChange={handleChange('firstName')}
                      error={!!errors.firstName} helperText={errors.firstName}
                    />
                    <CustomTextField
                      label="Last Name" fullWidth required
                      value={formData.lastName} onChange={handleChange('lastName')}
                      error={!!errors.lastName} helperText={errors.lastName}
                    />
                    <CustomTextField
                      label="Username" fullWidth required
                      value={formData.username} onChange={handleChange('username')}
                      error={!!errors.username} helperText={errors.username}
                    />
                    <CustomTextField
                      label="Email Address" type="email" fullWidth required disabled={emailDisabled}
                      value={formData.email} onChange={handleChange('email')}
                      error={!!errors.email} helperText={errors.email}
                    />
                    <CustomTextField
                      label="Password" type={showPassword ? 'text' : 'password'} fullWidth required
                      value={formData.password} onChange={handleChange('password')}
                      error={!!errors.password} helperText={errors.password}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <CustomTextField
                      label="PIN" type={showPin ? 'text' : 'password'} fullWidth
                      value={formData.managerPin} onChange={handleChange('managerPin')}
                      helperText="Optional for first-time owner setup"
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPin(!showPin)} edge="end">
                              {showPin ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </div>

                  <CustomButton type="submit" variant="contained" color="primary" fullWidth disabled={isSubmitting} className="mt-6 py-3.5 text-base font-semibold shadow-md hover:shadow-lg">
                    {isSubmitting ? 'Processing...' : 'Create Account'}
                  </CustomButton>

                  <div className="text-center mt-6">
                    <Typography variant="body2" className="text-slate-600">
                      Already have an account?{' '}
                      <Link href={ROUTE_PATH.LOGIN} underline="hover" className="font-bold text-primary">Sign In</Link>
                    </Typography>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col items-center text-center py-6 space-y-6">
                  <Typography variant="body1" className="text-red-600 font-medium bg-red-50 p-6 rounded-xl border border-red-100 shadow-inner w-full">
                    {errorMessage}
                  </Typography>
                  <CustomButton variant="outlined" color="primary" onClick={() => navigate(ROUTE_PATH.LOGIN)} className="px-8">Back to Login</CustomButton>
                </div>
              )}
            </>
          )}

        </CardContent>
      </Card>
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
