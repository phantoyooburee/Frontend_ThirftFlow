import React, { useState } from 'react';
import tfLogo from '../assets/TF.png';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  Link,
  Alert,
  Snackbar,
} from '@mui/material';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { CustomButton, CustomTextField } from '../components';
import { ROUTE_PATH, API_PATH } from '../constant';
import api from '../services/api';
import type { ForgotPasswordRequest, ResultListReply } from '../types/auth';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  // Form State
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Result State
  const [isSuccess, setIsSuccess] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'error' });

  // Validation 
  const validateEmail = (value: string): boolean => {
    if (!value.trim()) {
      setEmailError('Email is required.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('Email format is incorrect.');
      return false;
    }
    if (value.length > 100) {
      setEmailError('Email must not exceed 100 characters.');
      return false;
    }
    setEmailError('');
    return true;
  };

  //  Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) return;

    setIsSubmitting(true);
    try {
      const payload: ForgotPasswordRequest = { email };
      await api.post<ResultListReply<any>>(API_PATH.AUTH.FORGOT_PASSWORD, payload);
      setIsSuccess(true);
    } catch (error: any) {
      const rawData = error.response?.data?.data;
      const serverMsg =
        typeof rawData === 'string'
          ? rawData
          : rawData?.errorDesc || rawData?.errorDescription || error.response?.data?.message || 'Something went wrong. Please try again.';
      setEmailError(serverMsg);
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
              Forgot Password
            </Typography>
            <Typography variant="body2" className="text-slate-500 mt-1 text-center">
              Enter your email and we'll send you a reset link
            </Typography>
          </div>

          {/* Success State */}
          {isSuccess ? (
            <div className="flex flex-col items-center text-center space-y-6 py-4">
              <div className="w-20 h-20 rounded-full bg-green-50 border-2 border-green-200 flex items-center justify-center">
                <MarkEmailReadOutlinedIcon className="text-green-500" style={{ fontSize: 42 }} />
              </div>
              <div className="space-y-2">
                <Typography variant="h6" className="font-bold text-slate-800">
                  Check your inbox!
                </Typography>
                <Typography variant="body2" className="text-slate-500">
                  If <span className="font-semibold text-slate-700">{email}</span> is registered,
                  a password reset link has been sent. Please check your email.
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
          ) : (
            /* Form State */
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Email Field */}
              <CustomTextField
                id="forgot-password-email"
                label="Email Address"
                type="email"
                fullWidth
                required
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                error={!!emailError}
                helperText={emailError}
              />

              {/* Submit Button */}
              <CustomButton
                id="forgot-password-submit"
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                disabled={isSubmitting}
                className="py-3.5 text-base font-semibold shadow-md hover:shadow-lg"
              >
                {isSubmitting ? 'Sending...' : 'Send Reset Link'}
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
