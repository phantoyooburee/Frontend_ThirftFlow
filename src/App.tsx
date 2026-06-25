import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts';
import { ROUTE_PATH } from './constant/const';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* MainLayout จะครอบหน้าอื่นๆ ทั้งหมดที่อยู่ข้างใน */}
        <Route element={<MainLayout />}>
          
          {/* เมื่อเข้ามาหน้าแรก ให้ Redirect ไปที่ Dashboard ทันที */}
          <Route path={ROUTE_PATH.HOME} element={<Navigate to={ROUTE_PATH.DASHBOARD} replace />} />
          
          {/* หน้า Dashboard ที่เราทำ UI Showcase เอาไว้ */}
          <Route path={ROUTE_PATH.DASHBOARD} element={<Dashboard />} />
          
          {/* หน้าอื่นๆ (Mockup ไว้ก่อน) */}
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
          
          <Route path={ROUTE_PATH.SETTINGS} element={
            <div className="p-8 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-2">Settings</h2>
              <p>หน้าตั้งค่าระบบกำลังอยู่ในระหว่างการพัฒนา...</p>
            </div>
          } />
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
