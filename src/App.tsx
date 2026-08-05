import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts';
import { ROUTE_PATH } from './constant';
import { Dashboard, LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage, SettingsPage, InventoryPage, POSPage, RefundsPage, PromotionsPage, AuditLogsPage } from './pages';
import { useAppSelector, useAppDispatch } from './store/hooks';
import { fetchUserProfile } from './store/slices/authSlice';
import { CircularProgress, Box } from '@mui/material';

// Component สำหรับดัก Route ที่ต้อง Login ก่อนถึงจะเข้าได้
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  if (!isAuthenticated) {
    // ถ้ายังไม่ได้ล็อกอิน ให้เด้งไปหน้า Login 
    return <Navigate to={ROUTE_PATH.LOGIN} replace />;
  }
  return <>{children}</>;
};

const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  if (isAuthenticated) {
    return <Navigate to={ROUTE_PATH.DASHBOARD} replace />;
  }
  return <>{children}</>;
};

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, loading } = useAppSelector((state) => state.auth);

  React.useEffect(() => {
    // ให้สั่งยิง API ไปดึงข้อมูล Profile ล่าสุดกลับมา
    if (isAuthenticated && !user) {
      dispatch(fetchUserProfile());
    }
  }, [isAuthenticated, user, dispatch]);

  // แสดงหน้า Loading ระหว่างรอข้อมูล Profile
  if (isAuthenticated && !user && loading) {
    return (
      <Box className="min-h-screen flex items-center justify-center bg-slate-50">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <BrowserRouter>
      <Routes>

        <Route
          path={ROUTE_PATH.LOGIN}
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path={ROUTE_PATH.REGISTER}
          element={
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path={ROUTE_PATH.FORGOT_PASSWORD}
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path={ROUTE_PATH.RESET_PASSWORD}
          element={
            <PublicOnlyRoute>
              <ResetPasswordPage />
            </PublicOnlyRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* เมื่อเข้ามาหน้าแรก / ให้ Redirect ไปที่ Dashboard ทันที */}
          <Route path={ROUTE_PATH.HOME} element={<Navigate to={ROUTE_PATH.DASHBOARD} replace />} />

          <Route path={ROUTE_PATH.DASHBOARD} element={<Dashboard />} />

          <Route path={ROUTE_PATH.POS} element={<POSPage />} />

          <Route path={ROUTE_PATH.REFUNDS} element={<RefundsPage />} />

          <Route path={ROUTE_PATH.INVENTORY} element={<InventoryPage />} />

          <Route path={ROUTE_PATH.PROMOTIONS} element={<PromotionsPage />} />

          <Route path={ROUTE_PATH.AUDIT_LOGS} element={<AuditLogsPage />} />

          <Route path={ROUTE_PATH.SETTINGS} element={<SettingsPage />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
