import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, IconButton, Tooltip, InputAdornment,
  Switch, Snackbar, Alert, FormControlLabel, CircularProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import PublicIcon from '@mui/icons-material/Public';
import CategoryIcon from '@mui/icons-material/Category';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import CampaignIcon from '@mui/icons-material/Campaign';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import { CustomButton, CustomTextField } from '../components';
import { PromotionFormModal } from '../modals/PromotionFormModal';
import { useAppSelector } from '../store/hooks';
import { promotionService } from '../services/promotionService';
import { inventoryService } from '../services/inventoryService';
import type { CategoryResponse, ProductLotResponse } from '../types/inventory';
import type { PromotionResponseDto, PromotionRequestDto } from '../types/promotions';

// Helper: ป้องกันเวลาตกม้าตายเรื่อง Timezone (เติม Z หาก C# ไม่ได้ส่งมาเพื่อให้ JS ตีความแบบ UTC เสมอ)
const parseUTC = (dateStr?: string): Date => {
  if (!dateStr) return new Date(0);
  let isoStr = dateStr;
  if (!isoStr.endsWith('Z') && !isoStr.includes('+') && !isoStr.match(/-\d\d:\d\d$/)) {
    isoStr += 'Z';
  }
  return new Date(isoStr);
};

export default function PromotionsPage() {
  const { user } = useAppSelector((state) => state.auth);
  const [promotions, setPromotions] = useState<PromotionResponseDto[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [productLots, setProductLots] = useState<ProductLotResponse[]>([]);

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [onlyActive, setOnlyActive] = useState(false);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [editingData, setEditingData] = useState<PromotionResponseDto | null>(null);

  // Snackbar Notification
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const showNotification = (message: string, severity: 'success' | 'error' = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [promoRes, catRes, lotRes] = await Promise.all([
        promotionService.getAllPromotions(onlyActive),
        inventoryService.getCategories(),
        inventoryService.getProductLots()
      ]);
      setPromotions(promoRes.data || []);
      setCategories(catRes.data || []);
      setProductLots(lotRes.data || []);
    } catch (error: any) {
      console.error('Failed to load promotions data:', error);
      showNotification(error.response?.data?.data || 'Failed to fetch promotions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [onlyActive]);

  const handleOpenAdd = () => {
    setMode('add');
    setEditingData(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (promo: PromotionResponseDto) => {
    setMode('edit');
    setEditingData(promo);
    setModalOpen(true);
  };

  const handleToggleStatus = async (promo: PromotionResponseDto) => {
    try {
      await promotionService.togglePromotionActive(promo.id, user?.id);
      showNotification(`Status updated for "${promo.name}"`, 'success');
      loadData();
    } catch (error: any) {
      showNotification(error.response?.data?.data || error.response?.data?.message || 'Failed to toggle status', 'error');
    }
  };

  const handleModalSubmit = async (data: PromotionRequestDto) => {
    try {
      if (mode === 'add') {
        await promotionService.createPromotion(data);
        showNotification('🎉 Promotion created successfully!', 'success');
      } else if (editingData) {
        await promotionService.updatePromotion(editingData.id, data);
        showNotification('✅ Promotion updated successfully!', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (error: any) {
      showNotification(error.response?.data?.data || 'Failed to save promotion', 'error');
    }
  };

  // Filtered list กรองทั้งชื่อ และกรองโปรที่หมดอายุออกหากเปิด toggle Show Active Only
  const filteredPromotions = promotions.filter(p => {
    const isExpired = parseUTC(p.endDate) < new Date();
    if (onlyActive) {
      if (!p.isActive || isExpired) return false;
    }
    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(query) ||
      (p.description && p.description.toLowerCase().includes(query))
    );
  });

  const getTargetChip = (promo: PromotionResponseDto) => {
    if (promo.applicableCategoryId) {
      const catName = categories.find(c => c.id === promo.applicableCategoryId)?.name || `Cat #${promo.applicableCategoryId}`;
      return (
        <Chip
          icon={<CategoryIcon style={{ fontSize: 14 }} />}
          label={`Category: ${catName}`}
          size="small"
          className="bg-blue-50 text-blue-700 border border-blue-200 font-medium"
        />
      );
    }
    if (promo.applicableProductLotId) {
      const lotName = productLots.find(l => l.id === promo.applicableProductLotId)?.lotName || `Lot #${promo.applicableProductLotId}`;
      return (
        <Chip
          icon={<Inventory2Icon style={{ fontSize: 14 }} />}
          label={`Lot: ${lotName}`}
          size="small"
          className="bg-amber-50 text-amber-700 border border-amber-200 font-medium"
        />
      );
    }
    return (
      <Chip
        icon={<PublicIcon style={{ fontSize: 14 }} />}
        label="Global (All Items)"
        size="small"
        className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium"
      />
    );
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '-';
    try {
      const d = parseUTC(isoString);
      return d.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <Box className="w-full max-w-7xl mx-auto space-y-6 pb-12">
      <Box className="mb-6">
        <Typography variant="h4" className="font-bold text-slate-800 flex items-center gap-2">
          <CampaignIcon fontSize="large" color="primary" />
          Promotions & Discounts
        </Typography>
        <Typography variant="body1" color="text.secondary" className="mt-1">
          Manage marketing deals, special bundles, and discount campaigns for POS checkout.
        </Typography>
      </Box>

      <Paper className="p-4 rounded-2xl shadow-sm border border-slate-200 bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Box className="flex items-center gap-3">
          <FormControlLabel
            control={
              <Switch
                checked={onlyActive}
                onChange={(e) => setOnlyActive(e.target.checked)}
                color="primary"
                size="small"
              />
            }
            label={
              <Typography variant="body2" className="font-semibold text-slate-700">
                Show Active Only
              </Typography>
            }
            className="ml-0 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs"
          />
        </Box>

        <Box className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
          <form onSubmit={(e) => e.preventDefault()} className="w-full sm:w-72">
            <CustomTextField
              size="small"
              placeholder="Search promotion name or details..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
            />
          </form>
          <CustomButton
            variant="contained"
            color="primary"
            onClick={handleOpenAdd}
            className="w-full sm:w-auto whitespace-nowrap px-5 py-2 rounded-xl font-bold shadow-sm hover:shadow transition-all"
          >
            + Add Promotion
          </CustomButton>
        </Box>
      </Paper>

      <Paper elevation={0} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        <Box className="p-4 bg-rose-50/70 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-rose-900 flex items-center gap-2">
            <CampaignIcon className="text-rose-600" />
            Discount Campaigns ({filteredPromotions.length} records)
          </Typography>
        </Box>

        <TableContainer sx={{ maxHeight: 'calc(100vh - 360px)' }}>
          <Table stickyHeader sx={{ minWidth: 900 }} aria-label="sticky table">
            <TableHead>
              <TableRow sx={{ '& th': { bgcolor: '#f8fafc', fontWeight: 'bold', color: '#334155' } }}>
                <TableCell className="py-4">Campaign Name</TableCell>
                <TableCell className="py-4">Type & Deal</TableCell>
                <TableCell className="py-4">Applicability</TableCell>
                <TableCell className="py-4">Duration</TableCell>
                <TableCell className="text-center py-4">Status</TableCell>
                <TableCell className="text-right py-4">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" className="py-12">
                    <CircularProgress size={36} className="text-primary" />
                    <Typography variant="body2" color="text.secondary" className="mt-2">
                      Loading promotions...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredPromotions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" className="py-16">
                    <CampaignIcon sx={{ fontSize: 48 }} className="text-slate-300 mb-2" />
                    <Typography variant="h6" className="text-slate-600 font-bold">
                      No promotions found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {search ? 'Try adjusting your search query.' : 'Click "+ Add Promotion" to create your first discount deal.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredPromotions.map((row) => {
                  const isExpired = parseUTC(row.endDate) < new Date();
                  return (
                    <TableRow key={row.id} className="hover:bg-slate-50/80 transition-colors">
                      <TableCell className="py-4">
                        <Typography variant="body2" className="font-medium text-slate-800">
                          {row.name}
                        </Typography>
                        {row.description && (
                          <Typography variant="caption" color="text.secondary" className="block max-w-xs truncate">
                            {row.description}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        {row.promotionType === 'BUNDLE' ? (
                          <div className="flex items-center gap-2">
                            <CardGiftcardIcon className="text-purple-600" fontSize="small" />
                            <div>
                              <Chip label="BUNDLE" size="small" className="bg-purple-100 text-purple-800 font-bold mr-2" />
                              <span className="font-bold text-purple-900">
                                {row.conditionQuantity} Pcs @ ฿{row.bundlePrice?.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <LocalOfferIcon className="text-emerald-600" fontSize="small" />
                            <div>
                              <Chip label="PERCENT" size="small" className="bg-emerald-100 text-emerald-800 font-bold mr-2" />
                              <span className="font-bold text-emerald-700">
                                {row.discountValue}% OFF
                              </span>
                            </div>
                          </div>
                        )}
                      </TableCell>

                      <TableCell>{getTargetChip(row)}</TableCell>

                      <TableCell className="text-xs text-slate-600 space-y-1">
                        <div><span className="font-semibold text-slate-400">Start:</span> {formatDate(row.startDate)}</div>
                        <div><span className="font-semibold text-slate-400">End:</span> {formatDate(row.endDate)}</div>
                      </TableCell>

                      <TableCell className="text-center">
                        <Chip
                          label={isExpired ? 'Expired' : (row.isActive ? 'Active' : 'Inactive')}
                          color={isExpired ? 'default' : (row.isActive ? 'success' : 'default')}
                          variant={isExpired || !row.isActive ? 'outlined' : 'filled'}
                          size="small"
                          className={
                            isExpired
                              ? 'bg-slate-100 text-slate-500 border-slate-300 font-bold'
                              : row.isActive
                                ? 'font-bold'
                                : 'bg-slate-100 text-slate-600 border-slate-300 font-bold'
                          }
                        />
                      </TableCell>

                      <TableCell className="text-right">
                        <Tooltip title="Edit Promotion">
                          <IconButton onClick={() => handleOpenEdit(row)} size="small" className="text-slate-600 hover:text-primary mr-1">
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title={isExpired ? "Cannot activate expired promotion" : (row.isActive ? "Deactivate" : "Activate")}>
                          <span>
                            <IconButton
                              onClick={() => handleToggleStatus(row)}
                              disabled={isExpired}
                              color={row.isActive ? 'error' : 'success'}
                              size="small"
                              className={row.isActive ? "hover:bg-error/10" : "hover:bg-success/10"}
                            >
                              {row.isActive ? <ToggleOffIcon fontSize="small" /> : <ToggleOnIcon fontSize="small" />}
                            </IconButton>
                          </span>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Modal */}
      <PromotionFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        mode={mode}
        initialData={editingData}
        categories={categories}
        productLots={productLots}
      />

      {/* Snackbar Notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
