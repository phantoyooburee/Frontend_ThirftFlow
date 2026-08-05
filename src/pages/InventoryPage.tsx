import React, { useState, useEffect } from 'react';
import { Box, Tabs, Tab, Typography, Paper } from '@mui/material';
import { ProductsTab } from './inventory/ProductsTab';
import { CategoriesTab } from './inventory/CategoriesTab';
import { ProductLotsTab } from './inventory/ProductLotsTab';
import { SuppliersTab } from './inventory/SuppliersTab';
import { useAppSelector } from '../store/hooks';
import { inventoryService } from '../services/inventoryService';
import type { CategoryResponse, ProductLotResponse } from '../types/inventory';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import CategoryIcon from '@mui/icons-material/Category';
import AllInboxIcon from '@mui/icons-material/AllInbox';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

export const InventoryPage: React.FC = () => {
  const { user } = useAppSelector(state => state.auth);
  const canManageSettings = user?.role === 'Owner' || user?.role === 'Manager';
  const isOwner = user?.role === 'Owner';

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'lots' | 'suppliers'>('products');

  // Global state for Products form
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [productLots, setProductLots] = useState<ProductLotResponse[]>([]);

  const loadMasterData = async () => {
    try {
      const [catData, lotData] = await Promise.all([
        inventoryService.getCategories(),
        inventoryService.getProductLots()
      ]);
      setCategories(catData.data);
      setProductLots(lotData.data);
    } catch (err) {
      console.error('Failed to load master data', err);
    }
  };

  useEffect(() => {
    loadMasterData();
  }, []);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: 'products' | 'categories' | 'lots' | 'suppliers') => {
    setActiveTab(newValue);
    // Reload master data when switching back to products just in case
    if (newValue === 'products') {
      loadMasterData();
    }
  };

  return (
    <Box className="w-full max-w-7xl mx-auto pb-12">
      <Box className="mb-6">
        <Typography variant="h4" className="font-bold text-slate-800 flex items-center gap-2">
          <Inventory2Icon fontSize="large" color="primary" />
          Inventory Management
        </Typography>
        <Typography variant="body1" color="text.secondary" className="mt-1">
          Manage your products, stock levels, and item settings.
        </Typography>
      </Box>

      {canManageSettings && (
        <Paper className="mb-6 rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
            className="border-b border-slate-200 px-4 pt-1.5"
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                py: 2,
                px: 3,
                color: '#64748B',
                transition: 'all 0.2s',
                minHeight: 48,
                '&:hover': { color: '#0F172A', bgcolor: '#F8FAFC' },
                '&.Mui-selected': { color: '#0F172A' },
              },
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
                bgcolor: 'primary.main',
              },
            }}
          >
            <Tab value="products" icon={<Inventory2Icon className="mr-2 text-emerald-600" />} iconPosition="start" label="Products" />
            <Tab value="categories" icon={<CategoryIcon className="mr-2 text-purple-600" />} iconPosition="start" label="Categories" />
            {isOwner && <Tab value="lots" icon={<AllInboxIcon className="mr-2 text-amber-600" />} iconPosition="start" label="Product Lots" />}
            {isOwner && <Tab value="suppliers" icon={<LocalShippingIcon className="mr-2 text-teal-600" />} iconPosition="start" label="Suppliers" />}
          </Tabs>
        </Paper>
      )}

      {/* Tab Panels */}
      <Box className="mt-4">
        {activeTab === 'products' && <ProductsTab categories={categories} productLots={productLots} />}
        {activeTab === 'categories' && canManageSettings && <CategoriesTab />}
        {activeTab === 'lots' && isOwner && <ProductLotsTab />}
        {activeTab === 'suppliers' && isOwner && <SuppliersTab />}
      </Box>
    </Box>
  );
};
