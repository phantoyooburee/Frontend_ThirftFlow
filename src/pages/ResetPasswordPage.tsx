import React, { useState, useEffect } from 'react';
import tfLogo from '../assets/TF.png';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  Snackbar,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import { CustomButton, CustomTextField } from '../components';
import { ROUTE_PATH, API_PATH } from '../constant';
import api from '../services/api';
import type { ResetPasswordRequest, ResultListReply } from '../types/auth';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token');

  // UI States
  const [hasToken, setHasToken] = useState<boolean | null>(null); // null = ยังไม่ได้เช็ค
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  // Visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form Data
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });

  // Form Errors
  const [errors, setErrors] = useState({
    password: '',
    confirmPassword: '',
  });

  // Check Token on Mount 
  useEffect(() => {
    if (tokenFromUrl && tokenFromUrl.trim().length > 0) {
      setHasToken(true);
    } else {
      setHasToken(false);
    }
  }, [tokenFromUrl]);

  // Validation 
  const validateForm = (): boolean => {
    let isValid = true;
    const newErrors = { password: '', confirmPassword: '' };

    const passwordRegex = /^[a-zA-Z0-9!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,}$/;
    if (!formData.password) {
      newErrors.password = 'Password is required.';
      isValid = false;
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password = 'Min 8 chars with only letters, numbers, and special chars.';
      isValid = false;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm Password is required.';
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'The password and confirmation password do not match.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  //  Handlers 
  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload: ResetPasswordRequest = {
        token: tokenFromUrl || undefined,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      };
      await api.post<ResultListReply<any>>(API_PATH.AUTH.RESET_PASSWORD, payload);
      setIsSuccess(true);
    } catch (error: any) {
      const rawData = error.response?.data?.data;
      const serverMsg =
        typeof rawData === 'string'
          ? rawData
          : rawData?.errorDesc || rawData?.errorDescription || error.response?.data?.message || 'Something went wrong. Please try again.';
      setErrors({ password: serverMsg, confirmPassword: serverMsg });
      setSnackbar({ open: true, message: serverMsg, severity: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 p-4">

      <Card className="w-full max-w-md rounded-2xl shadow-xl border border-white/60 bg-white/90 backdrop-blur-sm">
        <CardContent className="p-8 sm:p-10">

          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <img src={tfLogo} alt="ThriftFlow Logo" className="w-32 h-32 object-contain rounded-2xl " />
            <Typography variant="h5" className="font-extrabold text-slate-800 tracking-tight">
              Reset Password
            </Typography>
            <Typography variant="body2" className="text-slate-500 mt-1 text-center">
              {hasToken === false
                ? 'Invalid or missing reset link'
                : 'Enter your new password below'}
            </Typography>
          </div>

          {/* ไม่มี Token  */}
          {hasToken === false && (
            <div className="flex flex-col items-center text-center py-4 space-y-6">
              <Typography
                variant="body1"
                className="text-red-600 font-medium bg-red-50 p-6 rounded-xl border border-red-100 shadow-inner w-full"
              >
                No reset token found. Please request a new password reset link from the Forgot Password page.
              </Typography>
              <CustomButton
                variant="outlined"
                color="primary"
                onClick={() => navigate(ROUTE_PATH.FORGOT_PASSWORD)}
                className="px-8"
              >
                Go to Forgot Password
              </CustomButton>
            </div>
          )}

          {/* Successful */}
          {isSuccess && (
            <div className="flex flex-col items-center text-center space-y-6 py-4">
              <div className="w-20 h-20 rounded-full bg-green-50 border-2 border-green-200 flex items-center justify-center">
                <TaskAltIcon className="text-green-500" style={{ fontSize: 42 }} />
              </div>
              <div className="space-y-2">
                <Typography variant="h6" className="font-bold text-slate-800">
                  Password Reset!
                </Typography>
                <Typography variant="body2" className="text-slate-500">
                  Your password has been updated successfully. You can now sign in with your new password.
                </Typography>
              </div>
              <CustomButton
                variant="contained"
                color="primary"
                fullWidth
                className="py-3 text-base font-semibold shadow-md hover:shadow-lg"
                onClick={() => navigate(ROUTE_PATH.LOGIN)}
              >
                Back to Login
              </CustomButton>
            </div>
          )}

          {/* กรณีมี Token และยังไม่ Success  */}
          {hasToken === true && !isSuccess && (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* New Password */}
              <CustomTextField
                id="reset-password-new"
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                required
                value={formData.password}
                onChange={handleChange('password')}
                error={!!errors.password}
                helperText={errors.password}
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

              {/* Confirm Password */}
              <CustomTextField
                id="reset-password-confirm"
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                fullWidth
                required
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {/* Submit */}
              <CustomButton
                id="reset-password-submit"
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                disabled={isSubmitting}
                className="py-3.5 text-base font-semibold shadow-md hover:shadow-lg"
              >
                {isSubmitting ? 'Resetting...' : 'Reset Password'}
              </CustomButton>

              {/* Back to Login */}
              <div className="text-center pt-1">
                <Typography variant="body2" className="text-slate-600">
                  Remember your password?{' '}
                  <Link href={ROUTE_PATH.LOGIN} underline="hover" className="font-bold text-primary">
                    Sign In
                  </Link>
                </Typography>
              </div>

            </form>
          )}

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
