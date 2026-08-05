import React, { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Paper, IconButton,
  InputAdornment, Avatar, CircularProgress, Chip,
  Snackbar, Alert, MenuItem
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { CustomTextField } from '../components/CustomTextField';
import { CustomButton } from '../components/CustomButton';
import { BarcodeScanner } from '../components';
import { inventoryService } from '../services/inventoryService';
import { storeService } from '../services/storeService';
import { posService } from '../services/posService';
import type { ProductResponse } from '../types/inventory';
import type { BranchResponse } from '../types/store';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
  setActiveShift,
  setCurrentBranchId
} from '../store/slices/posSlice';
import { CheckoutModal, ReceiptModal, OpenShiftModal, CloseShiftModal } from '../modals';
import CashTransactionModal from '../modals/CashTransactionModal';
import type { ReceiptData } from '../modals';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';

const COLOR_MAP: Record<string, string> = {
  'ดำ': '#1e293b',
  'แดง': '#ef4444',
  'น้ำเงิน': '#3b82f6',
  'ขาว': '#f8fafc',
  'เขียว': '#22c55e',
  'เหลือง': '#eab308',
  'เทา': '#64748b',
  'ชมพู': '#ec4899',
  'ส้ม': '#f97316',
  'ม่วง': '#a855f7',
  'น้ำตาล': '#78350f',
  'black': '#1e293b',
  'red': '#ef4444',
  'blue': '#3b82f6',
  'white': '#f8fafc',
  'green': '#22c55e',
  'yellow': '#eab308',
  'gray': '#64748b',
  'grey': '#64748b',
  'pink': '#ec4899',
  'orange': '#f97316',
  'purple': '#a855f7',
  'brown': '#78350f'
};

const getColorHex = (colorTag?: string) => {
  if (!colorTag) return 'transparent';
  const color = colorTag.trim().toLowerCase();
  return COLOR_MAP[color] || '#cbd5e1';
};

export default function POSPage() {
  // การจัดการตะกร้าสินค้าด้วย Redux
  const dispatch = useAppDispatch();
  const { cartItems, activeShift, currentBranchId } = useAppSelector(state => state.pos);
  const { user } = useAppSelector(state => state.auth);

  const [skuSearch, setSkuSearch] = useState('');
  const [genericProducts, setGenericProducts] = useState<ProductResponse[]>([]);
  const [loadingGrid, setLoadingGrid] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [checkingShift, setCheckingShift] = useState(true);
  const [openShiftModalOpen, setOpenShiftModalOpen] = useState(false);
  const [closeShiftModalOpen, setCloseShiftModalOpen] = useState(false);
  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [shiftSummaryAlert, setShiftSummaryAlert] = useState<any | null>(null);
  const [availableBranches, setAvailableBranches] = useState<BranchResponse[]>([]);

  const scannerRef = useRef<HTMLInputElement>(null);

  const fetchGenericProducts = async () => {
    setLoadingGrid(true);
    try {
      const data = await inventoryService.getProducts(1, 100, '', true, true);
      const validProducts = data.data.items.filter(p => p.isGenericSKU && p.quantityInStock > 0 && p.isActive !== false);
      setGenericProducts(validProducts);
    } catch (err) {
      console.error("Failed to load generic products", err);
    } finally {
      setLoadingGrid(false);
    }
  };
  // การจัดการการเปิด/ปิด Shift
  const initPOSShift = async (forceBranchId?: number) => {
    setCheckingShift(true);
    try {
      const branchesRes = await storeService.getAllBranches();
      const branchesData = branchesRes.data || [];
      setAvailableBranches(branchesData);

      let branchId = forceBranchId || currentBranchId;
      if (branchId) {
        const shiftRes = await posService.getActiveShift(branchId);
        if (shiftRes.data && shiftRes.data.status === 'OPEN') {
          dispatch(setActiveShift(shiftRes.data));
        } else {
          dispatch(setActiveShift(null));
          if (!forceBranchId) {
            dispatch(setCurrentBranchId(null as any));
          }
        }
      } else {
        dispatch(setActiveShift(null));
      }
    } catch (err) {
      console.error('Error checking active shift:', err);
      dispatch(setActiveShift(null));
    } finally {
      setCheckingShift(false);
    }
  };

  useEffect(() => {
    fetchGenericProducts();
    initPOSShift();
  }, []);

  // Auto-close mobile cart when it becomes empty
  useEffect(() => {
    if (cartItems.length === 0 && mobileCartOpen) {
      setMobileCartOpen(false);
    }
  }, [cartItems.length, mobileCartOpen]);

  // การจัดการการเพิ่มสินค้าด้วย SKU/Name Scanner Barcode
  const handleSkuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skuSearch.trim()) return;

    try {
      // เอา isGenericSKU = false ออก 
      const data = await inventoryService.getProducts(1, 1, skuSearch.trim(), undefined, true);
      if (data.data.items.length > 0) {
        const product = data.data.items[0];
        // ตัดเงื่อนไขเช็ค SKU ออก เพื่อให้ค้นหาจากชื่อแล้วเจอตัวแรกเด้งเข้าตะกร้าเลย
        dispatch(addToCart(product));
        setSkuSearch('');
      } else {
        setErrorMsg(`Product not found: ${skuSearch.trim()}`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(`Error scanning product: ${skuSearch.trim()}`);
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.product.sellingPrice * item.quantity), 0);

  return (
    <Box className="-m-4 sm:-m-6 md:-m-8 flex h-[calc(100vh-64px)] bg-slate-50 overflow-hidden relative">

      {/* LEFT SIDE / MOBILE BOTTOM SHEET: CART */}
      <Box className={`
        flex flex-col bg-white h-full shadow-[0_-8px_30px_rgb(0,0,0,0.12)] md:shadow-sm z-[1100] md:z-auto
        fixed inset-0 w-full transition-transform duration-300 ease-in-out
        ${mobileCartOpen ? 'translate-y-0' : 'translate-y-full'}
        md:relative md:translate-y-0 md:w-[380px] lg:w-[420px] xl:w-[440px] md:border-r md:border-slate-200 shrink-0
      `}>

        {/* Header & Scanner (Desktop) */}
        <Box className="p-4 border-b border-slate-100 hidden md:block">
          <Typography variant="h6" className="font-bold text-slate-800 mb-3">Cart</Typography>
          <form onSubmit={handleSkuSubmit} className="flex gap-2">
            <CustomTextField
              fullWidth
              size="small"
              placeholder="Scan Barcode or Enter SKU..."
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
              inputRef={scannerRef}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
              autoFocus
            />
            <IconButton
              color="primary"
              className="bg-primary/10 hover:bg-primary/20 rounded-lg shrink-0 h-10 w-10"
              onClick={() => setScannerOpen(true)}
            >
              <QrCodeScannerIcon fontSize="small" />
            </IconButton>
          </form>
        </Box>

        {/* Mobile Cart Header */}
        <Box className="p-4 border-b border-slate-200 flex md:hidden items-center justify-between bg-white shadow-sm shrink-0">
          <Box className="flex items-center gap-2">
            <ShoppingCartIcon className="text-primary" />
            <Typography variant="h6" className="font-bold text-slate-800">Cart ({cartItems.length})</Typography>
          </Box>
          <Box className="flex items-center gap-2">
            <CustomButton
              variant="outlined"
              size="small"
              color="primary"
              onClick={() => setMobileCartOpen(false)}
              startIcon={<AddIcon />}
              className="rounded-lg px-3 py-1 font-bold text-xs"
            >
              Add Item
            </CustomButton>
          </Box>
        </Box>

        {/* Cart Items List */}
        <Box className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-slate-50/50">
          {cartItems.length === 0 ? (
            <Box className="h-full flex flex-col items-center justify-center gap-3 text-primary select-none">
              <ShoppingCartIcon sx={{ fontSize: 48, opacity: 0.50 }} />
              <div className="text-center">
                <Typography variant="body2" className="font-semibold text-slate-400">Cart is empty</Typography>
                <Typography variant="caption" className="text-slate-300 block mt-0.5">Scan a barcode or tap a product</Typography>
              </div>
            </Box>
          ) : (
            cartItems.map((item) => (
              <Paper key={item.product.id} className="p-3 flex items-center gap-3 border border-slate-200 shadow-sm rounded-xl">
                <Avatar
                  src={item.product.imageUrl || ''}
                  variant="rounded"
                  className="w-16 h-16 bg-slate-100 border border-slate-200"
                />

                <Box className="flex-1 min-w-0">
                  <Typography variant="subtitle2" className="font-bold text-slate-800 truncate">
                    {item.product.name}
                  </Typography>
                  <Typography variant="caption" className="text-slate-500 block truncate">
                    {item.product.sku}
                  </Typography>
                  <Typography variant="body2" className="font-bold text-primary mt-1">
                    ฿{item.product.sellingPrice.toLocaleString()}
                  </Typography>
                </Box>

                <Box className="flex flex-col items-end gap-2">
                  <IconButton size="small" onClick={() => dispatch(removeFromCart(item.product.id))} className="text-slate-400 hover:text-red-500 hover:bg-red-50">
                    <DeleteIcon fontSize="small" />
                  </IconButton>

                  {item.product.isGenericSKU ? (
                    <Box className="flex items-center gap-2 bg-slate-100 rounded-lg px-1 py-0.5">
                      <IconButton
                        size="small"
                        onClick={() => dispatch(decrementQuantity(item.product.id))}
                        disabled={item.quantity <= 1}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography variant="body2" className="font-bold w-4 text-center">
                        {item.quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => dispatch(incrementQuantity(item.product.id))}
                        disabled={item.quantity >= item.product.quantityInStock}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : (
                    <Chip label="1" size="small" variant="outlined" className="bg-slate-50 border-slate-200" />
                  )}
                </Box>
              </Paper>
            ))
          )}
        </Box>

        {/* Total & Checkout Button */}
        <Box className="p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <Box className="flex justify-between items-center mb-4">
            <Typography variant="h6" className="text-slate-600">Total</Typography>
            <Typography variant="h4" className="font-bold text-primary">
              ฿{totalAmount.toLocaleString()}
            </Typography>
          </Box>
          <Box className="flex gap-2">
            <CustomButton
              variant="outlined"
              color="error"
              onClick={() => dispatch(clearCart())}
              disabled={cartItems.length === 0}
              className="px-4 shrink-0"
            >
              Clear
            </CustomButton>
            <CustomButton
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              className="py-3 text-lg rounded-xl"
              disabled={cartItems.length === 0}
              onClick={() => {
                setCheckoutOpen(true);
                setMobileCartOpen(false); // Close mobile cart when checkout opens
              }}
            >
              CHECKOUT
            </CustomButton>
          </Box>
        </Box>
      </Box>

      {/* RIGHT SIDE: PRODUCT GRID */}
      <Box className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
        <Box className="p-4 border-b border-slate-200 bg-white shadow-sm z-10 flex flex-col gap-3">
          <Box className="flex items-center justify-between flex-wrap gap-2">
            <Typography variant="h6" className="font-bold text-slate-800">Bulk Items</Typography>
            <Box className="flex items-center gap-2 flex-wrap">
              {availableBranches.length > 0 && (
                <CustomTextField
                  select
                  size="small"
                  value={currentBranchId || ''}
                  onChange={(e: any) => {
                    const newId = Number(e.target.value);
                    if (newId !== currentBranchId) {
                      dispatch(setCurrentBranchId(newId));
                      initPOSShift(newId);
                    }
                  }}
                  sx={{ minWidth: 180, '& .MuiInputBase-root': { height: 32, fontSize: '0.8rem', fontWeight: 'bold', bgcolor: 'slate.50', borderRadius: 2 } }}
                >
                  <MenuItem value="" disabled sx={{ fontSize: '0.85rem', color: 'text.secondary', fontStyle: 'italic' }}>
                    -- Select Branch --
                  </MenuItem>
                  {availableBranches.filter(b => b.isActive).map(b => (
                    <MenuItem key={b.id} value={b.id} sx={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                      📍 {b.branchName}
                    </MenuItem>
                  ))}
                </CustomTextField>
              )}

              {activeShift ? (
                <>
                  <Chip
                    icon={<PointOfSaleIcon />}
                    label={`Shift #${activeShift.id} (Started ฿${activeShift.startingCash.toLocaleString()})`}
                    color="success"
                    size="small"
                    className="font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                  />
                  <CustomButton
                    variant="outlined"
                    size="small"
                    onClick={() => setCashModalOpen(true)}
                    className="rounded-lg px-2.5 py-1 font-bold text-xs shrink-0 bg-white"
                  >
                    CASH IN/OUT
                  </CustomButton>
                  <CustomButton
                    variant="outlined"
                    size="small"
                    color="warning"
                    onClick={() => setCloseShiftModalOpen(true)}
                    className="rounded-lg px-2.5 py-1 font-bold text-xs shrink-0"
                  >
                    Close Shift
                  </CustomButton>
                </>
              ) : (
                <Chip
                  label="🔴 Shift Closed"
                  color="error"
                  size="small"
                  className="font-bold bg-rose-50 text-rose-700 border border-rose-200"
                />
              )}
            </Box>
          </Box>

          {/* Mobile Search/Scanner */}
          <form onSubmit={handleSkuSubmit} className="flex gap-2 md:hidden">
            <CustomTextField
              fullWidth
              size="small"
              placeholder="Scan Barcode or Enter SKU..."
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
            />
            <IconButton
              color="primary"
              className="bg-primary/10 hover:bg-primary/20 rounded-lg shrink-0 h-10 w-10"
              onClick={() => setScannerOpen(true)}
            >
              <QrCodeScannerIcon fontSize="small" />
            </IconButton>
          </form>
        </Box>

        <Box className="flex-1 overflow-y-auto p-4 pb-28 md:pb-4">
          {loadingGrid ? (
            <Box className="flex justify-center items-center h-full">
              <CircularProgress />
            </Box>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-6">
              {genericProducts.map((product) => {
                const isOutOfStock = product.quantityInStock <= 0;
                return (
                  <div key={product.id}>
                    <Paper
                      className={`p-3 h-full flex flex-col rounded-2xl border-2 transition-all cursor-pointer ${isOutOfStock ? 'opacity-50 border-slate-100 bg-slate-50' : 'border-transparent hover:border-primary/20 hover:shadow-md bg-white shadow-sm'}`}
                      onClick={() => !isOutOfStock && dispatch(addToCart(product))}
                    >
                      <Box className="relative mb-3">
                        <Avatar
                          src={product.imageUrl || ''}
                          variant="rounded"
                          className="w-full h-32 bg-slate-100"
                        />
                        {/* Color Dot */}
                        {product.colorTag && (
                          <Box
                            className="absolute top-2 right-2 w-4 h-4 rounded-full border-2 border-white shadow-sm"
                            sx={{ backgroundColor: getColorHex(product.colorTag) }}
                            title={product.colorTag}
                          />
                        )}
                        {isOutOfStock && (
                          <Box className="absolute inset-0 bg-white/60 flex items-center justify-center rounded">
                            <Chip label="Out of Stock" color="error" size="small" className="font-bold shadow-sm" />
                          </Box>
                        )}
                      </Box>

                      <Box className="flex-1 flex flex-col">
                        <Typography variant="subtitle2" className="font-bold text-slate-800 line-clamp-2 leading-tight mb-1">
                          {product.name}
                        </Typography>
                        <Box className="mt-auto pt-2 flex justify-between items-end">
                          {product.isGenericSKU ? (
                            <Box className="flex items-center gap-1.5">
                              <Box
                                sx={{
                                  width: 7,
                                  height: 7,
                                  borderRadius: '50%',
                                  flexShrink: 0,
                                  bgcolor:
                                    product.quantityInStock <= 0
                                      ? '#ef4444'
                                      : product.quantityInStock <= 10
                                        ? '#f59e0b'
                                        : '#22c55e',
                                }}
                              />
                              <Typography variant="caption" className="text-slate-500">
                                {product.quantityInStock <= 0 ? 'Out of stock' : `${product.quantityInStock} left`}
                              </Typography>
                            </Box>
                          ) : (
                            <Chip
                              label="Unique"
                              size="small"
                              sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: '#f1f5f9', color: '#64748b', border: '1px solid #e2e8f0' }}
                            />
                          )}
                          <Typography variant="body1" className="font-bold text-primary">
                            ฿{product.sellingPrice.toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </div>
                );
              })}
            </div>
          )}
        </Box>

        {/* Mobile Floating Cart Button */}
        {!mobileCartOpen && (
          <Box className="md:hidden fixed bottom-6 left-4 right-4 z-40">
            <CustomButton
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              className="rounded-2xl shadow-2xl shadow-primary/30 py-4 flex justify-between px-6 items-center"
              onClick={() => setMobileCartOpen(true)}
            >
              <div className="flex items-center gap-2">
                <ShoppingCartIcon />
                <span className="font-bold text-lg">Cart ({cartItems.length})</span>
              </div>
              <span className="font-bold text-lg">฿{totalAmount.toLocaleString()}</span>
            </CustomButton>
          </Box>
        )}
      </Box>

      {checkoutOpen && (
        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={(receipt) => {
            fetchGenericProducts();
            setReceiptData(receipt);
          }}
        />
      )}

      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-white rounded-2xl p-4 w-full max-w-md shadow-2xl">
            <Typography variant="h6" className="font-bold mb-4 text-center">Scan Barcode</Typography>
            <BarcodeScanner
              onScanSuccess={async (decodedText) => {
                setScannerOpen(false);
                try {
                  const data = await inventoryService.getProducts(1, 1, decodedText.trim(), undefined, true);
                  if (data.data.items.length > 0) {
                    dispatch(addToCart(data.data.items[0]));
                  } else {
                    setErrorMsg(`Product not found: ${decodedText}`);
                  }
                } catch (err) {
                  console.error(err);
                  setErrorMsg(`Error adding scanned product`);
                }
              }}
            />
            <CustomButton fullWidth variant="outlined" color="error" className="mt-4 font-semibold" onClick={() => setScannerOpen(false)}>
              Cancel
            </CustomButton>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptData && (
        <ReceiptModal
          open={!!receiptData}
          onClose={() => setReceiptData(null)}
          receipt={receiptData}
        />
      )}

      <Snackbar
        open={!!errorMsg}
        autoHideDuration={3000}
        onClose={() => setErrorMsg('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setErrorMsg('')}
          severity="error"
          variant="filled"
          sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}
        >
          {errorMsg}
        </Alert>
      </Snackbar>

      {/* FULL SCREEN BLUR OVERLAY FOR CLOSED SHIFT (ล็อกเบ็ดเสร็จทับทั้งหน้า) */}
      {!checkingShift && !activeShift && (
        <Box className="absolute inset-0 z-[1200] backdrop-blur-md bg-slate-900/40 flex items-center justify-center p-4 transition-all animate-fade-in">
          <Paper className="p-8 max-w-md w-full rounded-3xl shadow-2xl border border-white/20 text-center flex flex-col items-center gap-4 bg-white/95 backdrop-blur-xl">
            <Avatar className="w-20 h-20 bg-primary/10 text-primary mb-2 shadow-inner">
              <PointOfSaleIcon sx={{ fontSize: 44 }} />
            </Avatar>
            <Typography variant="h5" className="font-extrabold text-slate-800">
              POS Shift Closed
            </Typography>
            <Typography variant="body2" className="text-slate-500 max-w-xs leading-relaxed">
              Please open a sales shift to initialize the cash drawer, enable barcode scanning, and process customer checkout transactions.
            </Typography>

            {availableBranches.length > 0 && (
              <Box className="w-full text-left mt-1">
                <Typography variant="caption" className="font-bold text-slate-600 mb-1 block">
                  Select Branch / Market Location *
                </Typography>
                <CustomTextField
                  select
                  fullWidth
                  value={currentBranchId || ''}
                  onChange={(e: any) => {
                    const newId = Number(e.target.value);
                    if (newId !== currentBranchId) {
                      dispatch(setCurrentBranchId(newId));
                      initPOSShift(newId);
                    }
                  }}
                  helperText="Select the branch you are selling at today"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, fontWeight: 'bold' } }}
                >
                  <MenuItem value="" disabled sx={{ py: 1.5, color: 'text.secondary', fontStyle: 'italic', fontWeight: 'medium' }}>
                    -- Select Branch / Market Location --
                  </MenuItem>
                  {availableBranches.filter(b => b.isActive).map(b => (
                    <MenuItem key={b.id} value={b.id} sx={{ py: 1.5 }}>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800">{b.branchName}</span>
                        {b.locationDetails && (
                          <span className="text-xs text-slate-500">{b.locationDetails}</span>
                        )}
                      </div>
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Box>
            )}

            <CustomButton
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              className="mt-2 py-3.5 rounded-2xl text-base font-bold shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all"
              onClick={() => setOpenShiftModalOpen(true)}
              disabled={!currentBranchId}
            >
              Open Shift
            </CustomButton>
          </Paper>
        </Box>
      )}

      {/* Open Shift Modal */}
      <OpenShiftModal
        open={openShiftModalOpen}
        onClose={() => setOpenShiftModalOpen(false)}
        branchId={currentBranchId || (availableBranches[0]?.id || null)}
        branches={availableBranches}
        onSuccess={(newBranchId) => {
          if (newBranchId) {
            dispatch(setCurrentBranchId(newBranchId));
            initPOSShift(newBranchId);
          } else {
            initPOSShift();
          }
        }}
      />

      {/* Cash Transaction Modal คิดเงิน*/}
      {activeShift && user && (
        <CashTransactionModal
          open={cashModalOpen}
          onClose={() => setCashModalOpen(false)}
          branchId={activeShift.branchId}
          onSuccess={(amount, type) => {
            initPOSShift(activeShift.branchId);
            setShiftSummaryAlert({
              type: 'success',
              message: `Successfully processed ${type.replace('_', ' ')}: ฿${amount.toLocaleString()}`
            });
            setTimeout(() => setShiftSummaryAlert(null), 5000);
          }}
        />
      )}

      {/* Close Shift Modal */}
      <CloseShiftModal
        open={closeShiftModalOpen}
        onClose={() => setCloseShiftModalOpen(false)}
        shift={activeShift}
        onSuccess={(summary) => {
          setShiftSummaryAlert(summary || 'Shift closed successfully!');
          initPOSShift();
        }}
      />

      {/* Shift Summary Snackbar */}
      <Snackbar
        open={!!shiftSummaryAlert}
        autoHideDuration={6000}
        onClose={() => setShiftSummaryAlert(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setShiftSummaryAlert(null)}
          severity="success"
          variant="filled"
          sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}
        >
          {typeof shiftSummaryAlert === 'string' ? shiftSummaryAlert : 'Shift closed successfully! Cash drawer reconciled.'}
        </Alert>
      </Snackbar>
    </Box>
  );
}
