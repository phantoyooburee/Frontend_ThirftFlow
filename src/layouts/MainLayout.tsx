import React, { useState } from 'react';
import { Box, CssBaseline, Toolbar } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

const DRAWER_WIDTH = 260;

export const MainLayout: React.FC = () => {
  // State สำหรับควบคุมการเปิด/ปิด Sidebar บนจอมือถือ
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box sx={{ display: 'flex' }} className="min-h-screen bg-[#f7f7f9]">
      <CssBaseline />
      
      {/* ส่วนแถบด้านบน */}
      <TopNavbar 
        handleDrawerToggle={handleDrawerToggle} 
        drawerWidth={DRAWER_WIDTH} 
      />

      {/* ส่วนเมนูด้านซ้าย */}
      <Sidebar 
        mobileOpen={mobileOpen} 
        handleDrawerToggle={handleDrawerToggle} 
        drawerWidth={DRAWER_WIDTH} 
      />

      {/* พื้นที่เนื้อหาหลัก Main Content */}
      <Box
        component="main"
        sx={{ 
          flexGrow: 1, 
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } 
        }}
        className="flex flex-col"
      >
        {/* Toolbar เพื่อดันเนื้อหาลงมาไม่ให้ถูก TopNavbar ทับ */}
        <Toolbar className="h-16" />
        
        {/* แสดงผลหน้าเพจต่างๆ ที่เรียกผ่าน react-router-dom */}
        <Box className="p-4 sm:p-6 md:p-8 flex-1 overflow-auto">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};
