import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts';
import { ROUTE_PATH } from './constant';
import { Dashboard, LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage, SettingsPage } from './pages';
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

// Component สำหรับดัก Route หน้า Login (ถ้าล็อกอินแล้วไม่ควรเข้ามาหน้านี้ได้อีก)
const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  if (isAuthenticated) {
    // ถ้าล็อกอินอยู่แล้ว ดันเผลอกดมาหน้า Login ให้เด้งกลับไป Dashboard
    return <Navigate to={ROUTE_PATH.DASHBOARD} replace />;
  }
  return <>{children}</>;
};

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, loading } = useAppSelector((state) => state.auth);

  React.useEffect(() => {
    // ถ้าระบบบอกว่า "ล็อกอินอยู่" (มี Token) แต่ "ข้อมูล User หายไป" (เช่น พึ่งกด F5)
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

        {/* หน้าที่ต้อง Login ก่อน (Protected Routes) จะถูกครอบด้วย MainLayout อีกที */}
        <Route 
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* เมื่อเข้ามาหน้าแรก / ให้ Redirect ไปที่ Dashboard ทันที */}
          <Route path={ROUTE_PATH.HOME} element={<Navigate to={ROUTE_PATH.DASHBOARD} replace />} />
          
          {/* หน้า Dashboard ที่เราทำ UI Showcase เอาไว้ */}
          <Route path={ROUTE_PATH.DASHBOARD} element={<Dashboard />} />
          
          {/* หน้าอื่นๆ Mockup */}
          <Route path={ROUTE_PATH.POS} element={
            <div className="p-8 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-2">POS Module</h2>
              <p>หน้าระบบขายหน้าร้านกำลังอยู่ในระหว่างการพัฒนา...</p>
            </div>
          } />
          
          <Route path={ROUTE_PATH.INVENTORY} element={
            <div className="p-8 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-2">Inventory Module</h2>
              <p>หน้าระบบคลังสินค้ากำลังอยู่ในระหว่างการพัฒนา...</p>
            </div>
          } />
          
          <Route path={ROUTE_PATH.SETTINGS} element={<SettingsPage />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
