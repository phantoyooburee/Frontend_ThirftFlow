import React, { useState } from 'react';
import { Box, CssBaseline, Toolbar } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 72;

export const MainLayout: React.FC = () => {
  // State สำหรับควบคุมการเปิด/ปิด Sidebar บนจอมือถือ
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleToggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('sidebar_collapsed', String(next));
      return next;
    });
  };

  const currentDrawerWidth = isCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  return (
    <Box sx={{ display: 'flex' }} className="min-h-screen bg-[#f7f7f9]">
      <CssBaseline />
      
      {/* ส่วนแถบด้านบน */}
      <TopNavbar 
        handleDrawerToggle={handleDrawerToggle} 
        drawerWidth={currentDrawerWidth} 
      />

      {/* ส่วนเมนูด้านซ้าย */}
      <Sidebar 
        mobileOpen={mobileOpen} 
        handleDrawerToggle={handleDrawerToggle} 
        drawerWidth={currentDrawerWidth} 
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* พื้นที่เนื้อหาหลัก Main Content */}
      <Box
        component="main"
        sx={{ 
          flexGrow: 1, 
          width: { xs: '100%', lg: `calc(100% - ${currentDrawerWidth}px)` },
          minWidth: 0,
          transition: 'width 0.2s ease'
        }}
        className="flex flex-col"
      >
        {/* Toolbar เพื่อดันเนื้อหาลงมาไม่ให้ถูก TopNavbar ทับ */}
        <Toolbar className="h-16" />
        
        {/* แสดงผลหน้าเพจต่าง ที่เรียกผ่าน react-router-dom */}
        <Box className="p-4 sm:p-6 md:p-8 flex-1 overflow-auto">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};
