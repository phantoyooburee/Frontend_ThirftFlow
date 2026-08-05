import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton, Tooltip, Pagination, InputAdornment, Menu, MenuItem, Avatar, Snackbar, Alert

} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import PrintIcon from '@mui/icons-material/Print';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SearchIcon from '@mui/icons-material/Search';
import BuildIcon from '@mui/icons-material/Build'; // For Adjust Stock
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { CustomButton, CustomTextField } from '../../components';
import { ProductFormModal } from '../../modals/ProductFormModal';
import { PinVerificationModal } from '../../modals/PinVerificationModal';
import { AdjustStockModal } from '../../modals/AdjustStockModal';
import { BarcodePrintModal } from '../../modals/BarcodePrintModal';
import { InventoryExecutiveReportModal } from '../../modals/InventoryExecutiveReportModal';
import { inventoryService } from '../../services/inventoryService';
import type { ProductResponse, CategoryResponse, ProductLotResponse } from '../../types/inventory';
import { useAppSelector } from '../../store/hooks';

interface ProductsTabProps {
  categories: CategoryResponse[];
  productLots: ProductLotResponse[];
}

const getProductCost = (p: ProductResponse, lots: ProductLotResponse[]): number => {
  if (p.costPrice && Number(p.costPrice) > 0) return Number(p.costPrice);
  if ((p as any).costPerUnit && Number((p as any).costPerUnit) > 0) return Number((p as any).costPerUnit);
  if ((p as any).cost && Number((p as any).cost) > 0) return Number((p as any).cost);
  const lot = lots.find(l => l.id === p.productLotId || (p.productLotName && l.lotName === p.productLotName));
  if (lot) {
    if (Number(lot.costPerUnit) > 0) return Number(lot.costPerUnit);
    if (Number(lot.totalLotCost) > 0 && Number(lot.receivedQuantity) > 0) {
      return Number(lot.totalLotCost) / Number(lot.receivedQuantity);
    }
  }
  return 0;
};

export const ProductsTab: React.FC<ProductsTabProps> = ({ categories, productLots }) => {
  const { user } = useAppSelector(state => state.auth);
  const canEdit = user?.role === 'Owner' || user?.role === 'Manager';
  const isOwner = user?.role === 'Owner';

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  // Modals state
  const [exportReportOpen, setExportReportOpen] = useState(false);
  const [ownerStockSummary, setOwnerStockSummary] = useState<{
    totalSkus: number;
    totalUnits: number;
    totalCost: number;
    totalValue: number;
    loadingSummary: boolean;
  }>({
    totalSkus: 0,
    totalUnits: 0,
    totalCost: 0,
    totalValue: 0,
    loadingSummary: false,
  });

  // Modals state
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [editingData, setEditingData] = useState<any>(null);

  const [pinOpen, setPinOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<any>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustingProduct, setAdjustingProduct] = useState<ProductResponse | null>(null);
  const [adjustApiError, setAdjustApiError] = useState<string>('');

  const [printOpen, setPrintOpen] = useState(false);
  const [printProduct, setPrintProduct] = useState<ProductResponse | null>(null);

  // Action Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);

  const loadProducts = async (currentPage = 1, searchTerm = search) => {
    setLoading(true);
    try {
      const data = await inventoryService.getProducts(currentPage, 20, searchTerm);
      setProducts(data.data.items);
      setTotalPages(data.data.totalPages);
      setPage(data.data.page);

      if (isOwner) {
        setOwnerStockSummary(prev => ({ ...prev, loadingSummary: true }));
        Promise.all([
          inventoryService.getProducts(1, 1000, searchTerm),
          inventoryService.getProductLots()
        ]).then(([allRes, lotsRes]) => {
          const allItems = allRes.data.items || [];
          const allLots = lotsRes.data || productLots || [];
          const units = allItems.reduce((acc, p) => acc + (p.quantityInStock || 0), 0);
          const cost = allItems.reduce((acc, p) => acc + getProductCost(p, allLots) * (p.quantityInStock || 0), 0);
          const val = allItems.reduce((acc, p) => acc + (p.sellingPrice || 0) * (p.quantityInStock || 0), 0);
          setOwnerStockSummary({
            totalSkus: allItems.length,
            totalUnits: units,
            totalCost: cost,
            totalValue: val,
            loadingSummary: false,
          });
        }).catch(() => setOwnerStockSummary(prev => ({ ...prev, loadingSummary: false })));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts(1, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadProducts(1, search);
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    loadProducts(value, search);
  };

  const handleOpenAdd = () => {
    setFormMode('add');
    setEditingData(null);
    setFormOpen(true);
  };

  const handleOpenEdit = async (product: ProductResponse) => {
    handleCloseMenu();
    try {
      // Fetch full details in case the list API omits large fields like detail
      const res = await inventoryService.getProductById(product.id);
      setEditingData(res.data);
    } catch {
      // fallback to row data if fetch fails
      setEditingData(product);
    }
    setFormMode('edit');
    setFormOpen(true);
  };

  const handleFormSubmit = async (data: any, addAnother: boolean = false) => {
    if (formMode === 'edit') {
      setPendingAction({ type: 'edit', id: editingData.id, payload: data });
      setPinOpen(true);
    } else {
      if (!addAnother) {
        setFormOpen(false); // Close only if not adding another
      }
      // Add Product
      try {
        const res = await inventoryService.createProduct(data);
        loadProducts(page, search);
        setSnackbar({ open: true, message: 'Product created successfully!', severity: 'success' });
        // Prompt to print tag
        if (res.data && res.data.sku) {
          setPrintProduct(res.data);
          setPrintOpen(true);
        }
      } catch (err: any) {
        setSnackbar({ open: true, message: err.response?.data?.data || 'Error creating product', severity: 'error' });
      }
    }
  };

  const handleToggle = (id: number) => {
    setPendingAction({ type: 'toggle', id });
    setPinOpen(true);
    handleCloseMenu();
  };

  const handleOpenAdjust = (product: ProductResponse) => {
    setAdjustingProduct(product);
    setAdjustApiError('');
    setAdjustOpen(true);
    handleCloseMenu();
  };

  const handleAdjustSubmit = (quantity: number, actionType: string, note?: string) => {
    if (adjustingProduct) {
      setPendingAction({
        type: 'adjust',
        payload: { productId: adjustingProduct.id, quantity, actionType, note }
      });
      setPinOpen(true);
    }
  };

  const handleOpenPrint = (product: ProductResponse) => {
    setPrintProduct(product);
    setPrintOpen(true);
    handleCloseMenu();
  };

  const handlePinVerify = async (pin: string) => {
    if (!pendingAction) return;

    try {
      if (pendingAction.type === 'edit') {
        await inventoryService.updateProduct(pendingAction.id, pendingAction.payload, pin);
      } else if (pendingAction.type === 'toggle') {
        await inventoryService.toggleProductActive(pendingAction.id, pin);
      } else if (pendingAction.type === 'adjust') {
        try {
          await inventoryService.adjustStock(pendingAction.payload, pin);
          setPinOpen(false);
          setPendingAction(null);
          setAdjustOpen(false);
          setAdjustApiError('');
          loadProducts(page, search);
          setSnackbar({ open: true, message: 'Stock adjusted successfully!', severity: 'success' });
          return; // Exit early since we handled the success
        } catch (adjustErr: any) {
          const resData = adjustErr.response?.data;
          const errMsg = resData?.message || (typeof resData?.data === 'string' ? resData.data : null) || adjustErr.message || 'Adjustment failed';
          if (errMsg.toLowerCase().includes('pin') || errMsg.toLowerCase().includes('unauthorized')) {
            throw new Error(errMsg); // Re-throw to show inside PIN modal
          }
          // If adjust fails, close PIN modal and show error in Adjust Modal
          setPinOpen(false);
          setAdjustApiError(errMsg);
          return; // Exit early to prevent closing Adjust Modal
        }
      }

      if (pendingAction.type === 'edit') {
        await inventoryService.updateProduct(pendingAction.id, pendingAction.payload, pin);
        setSnackbar({ open: true, message: 'Product updated successfully!', severity: 'success' });
      } else if (pendingAction.type === 'toggle') {
        await inventoryService.toggleProductActive(pendingAction.id, pin);
        setSnackbar({ open: true, message: 'Product status updated!', severity: 'success' });
      }

      // Default success for edit/toggle
      setPinOpen(false);
      setPendingAction(null);
      setFormOpen(false);
      loadProducts(page, search);
    } catch (err: any) {
      throw err; // Let Pin modal handle edit/toggle errors
    }
  };

  const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>, id: number) => {
    setAnchorEl(event.currentTarget);
    setActiveMenuId(id);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setActiveMenuId(null);
  };

  return (
    <Box className="w-full space-y-6">
      {/* Filter and Action Control Card */}
      <Paper className="p-4 rounded-2xl shadow-sm border border-slate-200 bg-white flex flex-col sm:flex-row justify-between items-center gap-4">
        <Box className="w-full sm:w-80">
          <form onSubmit={handleSearch} className="w-full">
            <CustomTextField
              size="small"
              placeholder="Search Name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
              fullWidth
            />
          </form>
        </Box>
        <Box className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          {isOwner && (
            <CustomButton
              variant="contained"
              color="secondary"
              onClick={() => setExportReportOpen(true)}
              startIcon={<AssessmentIcon />}
              className="w-full sm:w-auto"
              sx={{
                height: 44,
                fontWeight: 800,
                px: 3,
                borderRadius: '12px',
                bgcolor: 'secondary.main',
                '&:hover': { bgcolor: 'primary.main' },
              }}
            >
              Export Stock Report
            </CustomButton>
          )}
          <CustomButton
            variant="contained"
            color="primary"
            onClick={handleOpenAdd}
            className="w-full sm:w-auto whitespace-nowrap px-5 font-bold shadow-sm hover:shadow transition-all"
            sx={{
              height: 44,
              borderRadius: '12px',
              fontWeight: 800,
            }}
          >
            + Add Product
          </CustomButton>
        </Box>
      </Paper>

      {/* OWNER LIVE INVENTORY VALUATION BANNER */}
      {isOwner && (
        <Box
          sx={{
            mb: 2,
            p: 2.5,
            borderRadius: 3,
            bgcolor: 'white',
            boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.07)',
            border: '1px solid #cbd5e1',
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2.5,
                  bgcolor: '#ecfdf5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #a7f3d0',
                }}
              >
                <Inventory2Icon sx={{ color: '#059669', fontSize: 24 }} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 900, letterSpacing: 0.5, textTransform: 'uppercase', color: '#0f172a' }}>
                    Owner Executive Inventory Valuation
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: 12, color: '#64748b', mt: 0.25 }}>
                  Live stock quantity and cost valuation summary across active inventory
                </Typography>
              </Box>
            </Box>

            {/* Stats Grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                width: '100%',
                mt: 2.5,
                pt: 2.5,
                borderTop: '1px solid #cbd5e1',
              }}
            >
              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                  borderRight: { xs: 'none', md: '1px solid #cbd5e1' },
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Total SKUs
                </Typography>
                <Typography sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  {ownerStockSummary.loadingSummary ? '...' : `${ownerStockSummary.totalSkus.toLocaleString()} SKUs`}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                  borderRight: { xs: 'none', md: '1px solid #cbd5e1' },
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#2563eb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Total Stock Units
                </Typography>
                <Typography sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 900, color: '#1d4ed8', mt: 0.5 }}>
                  {ownerStockSummary.loadingSummary ? '...' : `${ownerStockSummary.totalUnits.toLocaleString()} Units`}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                  borderRight: { xs: 'none', md: '1px solid #cbd5e1' },
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#059669', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Total Cost Valuation
                </Typography>
                <Typography sx={{ fontSize: { xs: 18, sm: 22 }, fontWeight: 900, color: '#047857', mt: 0.5 }}>
                  {ownerStockSummary.loadingSummary ? '...' : `฿${ownerStockSummary.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  px: 2,
                  py: 1,
                }}
              >
                <Typography sx={{ fontSize: 11.5, color: '#7c3aed', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Potential Revenue
                </Typography>
                <Typography sx={{ fontSize: { xs: 19, sm: 24 }, fontWeight: 900, color: '#6d28d9', mt: 0.5 }}>
                  {ownerStockSummary.loadingSummary ? '...' : `฿${ownerStockSummary.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Products Table with Header Bar */}
      <Paper elevation={0} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        <Box className="p-4 bg-emerald-50/70 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-emerald-900 flex items-center gap-2">
            <Inventory2Icon className="text-emerald-600" />
            Products List ({products.length} records)
          </Typography>
          <Typography variant="caption" className="text-slate-500 font-medium">
            Page {page} of {totalPages || 1}
          </Typography>
        </Box>

        <TableContainer sx={{ width: '100%', overflowX: 'auto', maxHeight: 'calc(100vh - 360px)' }}>
          <Table stickyHeader sx={{ minWidth: 900 }} aria-label="sticky table">
            <TableHead>
              <TableRow sx={{ '& th': { bgcolor: '#f8fafc', fontWeight: 'bold', color: '#334155' } }}>
                <TableCell className="w-16">Image</TableCell>
                <TableCell>Product Name</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Category</TableCell>
                <TableCell className="text-right">Price</TableCell>
                <TableCell className="text-right">Stock</TableCell>
                <TableCell className="text-center">Status</TableCell>
                <TableCell className="text-center">Type</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Avatar src={row.imageUrl} variant="rounded" sx={{ width: 40, height: 40 }} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" className="font-medium text-slate-800">{row.name}</Typography>
                    <Typography variant="caption" color="text.secondary" className="block">Lot: {row.productLotName}</Typography>
                  </TableCell>
                  <TableCell>{row.sku}</TableCell>
                  <TableCell>{row.categoryName}</TableCell>
                  <TableCell align="right" className="font-medium text-emerald-600">
                    ฿{row.sellingPrice.toLocaleString()}
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" className={row.quantityInStock <= 5 ? 'text-red-500 font-bold' : ''}>
                      {row.quantityInStock.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10.5px',
                        borderRadius: '9999px',
                        backgroundColor: row.isActive ? '#F0FDF4' : '#FEF2F2',
                        color: row.isActive ? '#166534' : '#991B1B',
                        border: `1px solid ${row.isActive ? '#BBF7D0' : '#FECACA'}`,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                      }}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '9999px',
                          backgroundColor: row.isActive ? '#22C55E' : '#EF4444'
                        }}
                      />
                      {row.isActive ? 'Active' : 'Sold Out'}
                    </span>
                  </TableCell>
                  <TableCell align="center">
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10.5px',
                        borderRadius: '9999px',
                        backgroundColor: row.isGenericSKU ? '#EEF2FF' : '#FFFBEB',
                        color: row.isGenericSKU ? '#3730A3' : '#92400E',
                        border: `1px solid ${row.isGenericSKU ? '#C7D2FE' : '#FDE68A'}`,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                      }}
                    >
                      <span
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '9999px',
                          backgroundColor: row.isGenericSKU ? '#4F46E5' : '#F59E0B'
                        }}
                      />
                      {row.isGenericSKU ? 'Generic' : 'Unique'}
                    </span>
                  </TableCell>

                  <TableCell align="right">
                    {canEdit && (
                      <>
                        <Tooltip title="Print Tag">
                          <IconButton onClick={() => handleOpenPrint(row)} color="primary" size="small">
                            <PrintIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <IconButton onClick={(e) => handleOpenMenu(e, row.id)} size="small">
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </>
                    )}
                    {/* Action Menu for Manager/Owner */}
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && activeMenuId === row.id}
                      onClose={handleCloseMenu}
                    >
                      <MenuItem onClick={() => handleOpenEdit(row)}>
                        <EditIcon fontSize="small" className="mr-2 text-slate-500" /> Edit Product
                      </MenuItem>
                      <MenuItem onClick={() => handleOpenAdjust(row)}>
                        <BuildIcon fontSize="small" className="mr-2 text-blue-500" /> Adjust Stock
                      </MenuItem>
                      <MenuItem onClick={() => handleToggle(row.id)}
                        sx={{
                          color: row.isActive ? "error.main" : "success.main",
                        }}>
                        {row.isActive ? (
                          <><ToggleOffIcon fontSize="small" className="mr-2 text-red-500" /> Deactivate</>
                        ) : (
                          <><ToggleOnIcon fontSize="small" className="mr-2 text-green-500" /> Activate</>
                        )}
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
              {products.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={9} align="center" className="py-8 text-slate-500">
                    No products found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {totalPages > 1 && (
          <Box className="p-4 bg-slate-50 border-t border-slate-200 flex justify-center">
            <Pagination count={totalPages} page={page} onChange={handlePageChange} color="primary" />
          </Box>
        )}
      </Paper>

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        mode={formMode}
        initialData={editingData}
        categories={categories}
        productLots={productLots}
      />

      <PinVerificationModal
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onVerify={handlePinVerify}
        cancelLabel={pendingAction?.type === 'edit' || pendingAction?.type === 'adjust' ? 'Back' : 'Cancel'}
      />

      {adjustingProduct && (
        <AdjustStockModal
          open={adjustOpen}
          onClose={() => setAdjustOpen(false)}
          onSubmit={handleAdjustSubmit}
          productName={adjustingProduct.name}
          apiError={adjustApiError}
        />
      )}

      <BarcodePrintModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        sku={printProduct?.sku || ''}
        productName={printProduct?.name || ''}
        width={printProduct?.width}
        length={printProduct?.length}
        neckTag={printProduct?.neckTag}
      />

      <InventoryExecutiveReportModal
        open={exportReportOpen}
        onClose={() => setExportReportOpen(false)}
        searchFilter={search}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%', borderRadius: 2, boxShadow: 3, fontWeight: 'bold' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
