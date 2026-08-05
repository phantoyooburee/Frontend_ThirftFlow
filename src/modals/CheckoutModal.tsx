import React, { useState, useRef, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Typography, InputAdornment,
  CircularProgress, Divider, useMediaQuery, useTheme, Alert, Chip
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PaymentsIcon from '@mui/icons-material/Payments';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import SavingsIcon from '@mui/icons-material/Savings';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { CustomTextField } from '../components/CustomTextField';
import { CustomButton } from '../components/CustomButton';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { clearCart } from '../store/slices/posSlice';
import { posService } from '../services/posService';
import type { CartPreviewResponse } from '../services/posService';
import { PinVerificationModal } from './PinVerificationModal';
import { WebcamCaptureModal } from './WebcamCaptureModal';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: (receipt: any) => void;
}

export default function CheckoutModal({ open, onClose, onSuccess }: CheckoutModalProps) {
  const dispatch = useAppDispatch();
  const { cartItems, currentBranchId } = useAppSelector(state => state.pos);

  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [skipPromotion, setSkipPromotion] = useState(false);
  const [specialPrice, setSpecialPrice] = useState<number | ''>('');

  const [showPinModal, setShowPinModal] = useState(false);
  const [showSpecialPriceModal, setShowSpecialPriceModal] = useState(false);
  const [tempSpecialPrice, setTempSpecialPrice] = useState<number | ''>('');

  // ── Cash Received ──
  const [cashReceived, setCashReceived] = useState<number | ''>('');

  const [slipImage, setSlipImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const theme = useTheme();
  const [webcamOpen, setWebcamOpen] = useState(false);

  // ตรวจเช็คว่าเป็นอุปกรณ์มือถือ/แท็บเล็ต/iPad Pro
  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0));
  const isIPadPro = typeof navigator !== 'undefined' && navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1;
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('lg'));
  const isMobileOrTablet = Boolean(isTouchDevice && (/Android|webOS|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent) || isIPadPro || isSmallScreen));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewData, setPreviewData] = useState<CartPreviewResponse | null>(null);
  const [calculating, setCalculating] = useState(false);

  // Reset cashReceived when payment method changes
  useEffect(() => {
    setCashReceived('');
  }, [paymentMethod]);

  useEffect(() => {
    let isMounted = true;
    // fetch preview cart data to get netAmount, totalDiscount, totalPay for update total in UI
    const fetchPreview = async () => {
      setCalculating(true);
      try {
        const req = {
          items: cartItems.map(item => ({ productId: item.product.id, quantity: item.quantity })),
          skipPromotion,
          specialPrice: specialPrice === '' ? null : specialPrice
        };
        const res = await posService.calculateCart(req);
        if (isMounted) {
          setPreviewData(res.data);
        }
      } catch (err) {
        console.error("Calculate cart failed:", err);
      } finally {
        if (isMounted) setCalculating(false);
      }
    };

    if (cartItems.length > 0) {
      fetchPreview();
    } else {
      setPreviewData(null);
    }

    return () => { isMounted = false; };
  }, [cartItems, skipPromotion, specialPrice]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSlipImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // ── Derived: client-side change due preview ──
  // When specialPrice is set, it overrides the calculated net amount (backend applies it at checkout time,
  // so previewData.netAmount still shows the un-overridden total — we use specialPrice directly here).
  const netAmount = previewData?.netAmount ?? 0;
  const effectiveNetAmount = specialPrice !== '' ? Number(specialPrice) : netAmount;
  const clientChangeDue =
    paymentMethod === 'CASH' && cashReceived !== '' && Number(cashReceived) >= effectiveNetAmount
      ? Number(cashReceived) - effectiveNetAmount
      : null;
  const isInsufficientCash =
    paymentMethod === 'CASH' && cashReceived !== '' && Number(cashReceived) < effectiveNetAmount;


  const executeCheckout = async (pin: string = '') => {
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('branchId', (currentBranchId || 1).toString());
      formData.append('paymentMethod', paymentMethod);
      if (slipImage) formData.append('slipImage', slipImage);
      formData.append('skipPromotion', skipPromotion.toString());
      if (specialPrice !== '') formData.append('specialPrice', specialPrice.toString());
      if (pin) formData.append('managerPin', pin);

      // ── Send cashReceived to backend (CASH only) ──
      if (paymentMethod === 'CASH' && cashReceived !== '') {
        formData.append('cashReceived', cashReceived.toString());
      }

      const orderItems = cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      }));
      formData.append('orderItemsJson', JSON.stringify(orderItems));
      // call data to Backend
      const response = await posService.checkout(formData);

      // Success
      const completedItems = [...cartItems];
      dispatch(clearCart());
      onSuccess?.({ ...response.data, items: completedItems });
      onClose();
    } catch (err: any) {
      console.error(err);
      const resData = err.response?.data;
      const errMsg = resData?.message || (typeof resData?.data === 'string' ? resData.data : null) || err.message || 'Checkout failed';

      if (pin && (errMsg.toLowerCase().includes('pin') || errMsg.toLowerCase().includes('unauthorized'))) {
        // if it's a PIN error, throw it so PinVerificationModal shows it
        throw new Error(errMsg);
      }

      // For other errors (like negative price, slip missing), set it locally to show in CheckoutModal
      // Not throwing will allow the PinVerificationModal to close successfully.
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate cash received for CASH payment
    if (paymentMethod === 'CASH') {
      if (cashReceived === '' || cashReceived === undefined) {
        setError('Please enter the cash amount received from the customer.');
        return;
      }
      if (Number(cashReceived) < effectiveNetAmount) {
        setError(`Insufficient cash received. Minimum required is ฿${effectiveNetAmount.toLocaleString()}`);
        return;
      }
    }

    if (paymentMethod === 'TRANSFER' && isMobileOrTablet && !slipImage) {
      setError('Please take a photo or upload the transfer slip (Required on Mobile/Tablet).');
      return;
    }

    if (skipPromotion || specialPrice !== '') {
      setShowPinModal(true);
      return;
    }

    executeCheckout('');
  };

  const isSpecialPriceError = error ? error.toLowerCase().includes('special price') || error.toLowerCase().includes('price') : false;
  const isSlipError = error ? error.toLowerCase().includes('slip') : false;
  const isCashError = error ? (error.toLowerCase().includes('insufficient') || error.toLowerCase().includes('เงิน') || error.toLowerCase().includes('cash')) : false;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      classes={{ paper: 'rounded-[24px] overflow-hidden' }}
    >
      <DialogTitle sx={{ p: { xs: 2, sm: 2.5 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <ShoppingCartIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              Checkout
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Complete customer order & payment
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ px: 3, py: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

            {/* Total Summary - Receipt Style */}
            <Box sx={{ bgcolor: 'grey.50', p: 3, borderRadius: 4, border: '1px solid', borderColor: 'grey.200', position: 'relative', overflow: 'hidden' }}>
              {calculating && (
                <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, backdropFilter: 'blur(1px)' }}>
                  <CircularProgress size={24} />
                </Box>
              )}

              {previewData ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Total Amount</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', color: previewData.totalAmount !== previewData.netAmount ? 'text.secondary' : 'text.primary', textDecoration: previewData.totalAmount !== previewData.netAmount ? 'line-through' : 'none' }}>
                      ฿{previewData.totalAmount.toLocaleString()}
                    </Typography>
                  </Box>

                  {previewData.discountAmount > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>Discount</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 'bold', color: 'error.main' }}>
                        -฿{previewData.discountAmount.toLocaleString()}
                      </Typography>
                    </Box>
                  )}

                  <Divider sx={{ my: 1, borderColor: 'grey.200' }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, mb: 0.5 }}>Net Amount Due</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, color: 'primary.main' }}>
                      ฿{previewData.netAmount.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 'medium' }}>Calculating net amount...</Typography>
                </Box>
              )}
            </Box>

            {/* Payment Method */}
            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 'bold', mb: 1, display: 'block', letterSpacing: 1 }}>Payment Method</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                {/* CASH */}
                <Box sx={{ position: 'relative' }}>
                  <CustomButton
                    variant={paymentMethod === 'CASH' ? 'contained' : 'outlined'}
                    color={paymentMethod === 'CASH' ? 'primary' : 'inherit'}
                    onClick={() => setPaymentMethod('CASH')}
                    fullWidth
                    sx={{
                      py: 1.5, borderRadius: 3, fontWeight: 'bold', fontSize: '15px',
                      borderColor: paymentMethod !== 'CASH' ? 'grey.300' : 'transparent',
                      color: paymentMethod !== 'CASH' ? 'text.secondary' : 'white',
                    }}
                    startIcon={<PaymentsIcon />}
                  >
                    CASH
                  </CustomButton>
                  {paymentMethod === 'CASH' && (
                    <CheckCircleIcon
                      sx={{ position: 'absolute', top: -6, right: -6, fontSize: 18, color: '#059669', bgcolor: 'white', borderRadius: '50%' }}
                    />
                  )}
                </Box>
                {/* TRANSFER */}
                <Box sx={{ position: 'relative' }}>
                  <CustomButton
                    variant={paymentMethod === 'TRANSFER' ? 'contained' : 'outlined'}
                    color={paymentMethod === 'TRANSFER' ? 'primary' : 'inherit'}
                    onClick={() => setPaymentMethod('TRANSFER')}
                    fullWidth
                    sx={{
                      py: 1.5, borderRadius: 3, fontWeight: 'bold', fontSize: '15px',
                      borderColor: paymentMethod !== 'TRANSFER' ? 'grey.300' : 'transparent',
                      color: paymentMethod !== 'TRANSFER' ? 'text.secondary' : 'white',
                    }}
                    startIcon={<AccountBalanceIcon />}
                  >
                    TRANSFER
                  </CustomButton>
                  {paymentMethod === 'TRANSFER' && (
                    <CheckCircleIcon
                      sx={{ position: 'absolute', top: -6, right: -6, fontSize: 18, color: '#059669', bgcolor: 'white', borderRadius: '50%' }}
                    />
                  )}
                </Box>
              </Box>
            </Box>

            {/* ── CASH: Cash Received + Change Due ── */}
            {paymentMethod === 'CASH' && (
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 4,
                  border: '1.5px solid',
                  borderColor: isCashError || isInsufficientCash ? 'error.main' : clientChangeDue !== null ? 'success.main' : 'grey.300',
                  bgcolor: isCashError || isInsufficientCash ? 'error.50' : clientChangeDue !== null ? '#f0fdf4' : 'grey.50',
                  transition: 'all 0.2s',
                }}
              >
                <Typography
                  variant="overline"
                  sx={{
                    fontWeight: 'bold', letterSpacing: 1, mb: 1.5, display: 'block',
                    color: isCashError || isInsufficientCash ? 'error.main' : 'text.secondary',
                  }}
                >
                  Cash Received *
                </Typography>

                <CustomTextField
                  fullWidth
                  type="number"
                  placeholder={`Min ฿${effectiveNetAmount.toLocaleString()}`}
                  value={cashReceived}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCashReceived(val === '' ? '' : Number(val));
                    setError('');
                  }}
                  error={isInsufficientCash || isCashError}
                  inputProps={{ min: 0, step: 1 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SavingsIcon fontSize="small" sx={{ color: isInsufficientCash ? 'error.main' : 'text.secondary' }} />
                        <Typography sx={{ ml: 0.5, fontWeight: 'bold', color: isInsufficientCash ? 'error.main' : 'text.secondary' }}>฿</Typography>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ mb: 1.5 }}
                />

                {/* Quick Amount Buttons */}
                {effectiveNetAmount > 0 && (
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: clientChangeDue !== null || isInsufficientCash ? 1.5 : 0 }}>
                    {[
                      effectiveNetAmount,
                      ...([20, 50, 100, 500, 1000]
                        .map(b => Math.ceil(effectiveNetAmount / b) * b)
                        .filter((v, i, arr) => v > effectiveNetAmount && arr.indexOf(v) === i)
                        .slice(0, 4))
                    ].map((amt) => (
                      <Chip
                        key={amt}
                        label={`฿${amt.toLocaleString()}`}
                        size="small"
                        onClick={() => { setCashReceived(amt); setError(''); }}
                        color={cashReceived === amt ? 'primary' : 'default'}
                        variant={cashReceived === amt ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 'bold', cursor: 'pointer', borderRadius: 2, fontSize: '12px', '&:hover': { bgcolor: 'primary.50' } }}
                      />
                    ))}
                  </Box>
                )}

                {/* Change Due Preview */}
                {clientChangeDue !== null && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: '#dcfce7', borderRadius: 3, border: '1px solid #bbf7d0' }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#166534' }}> Change Due</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 900, color: '#15803d' }}>
                      ฿{clientChangeDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                )}

                {isInsufficientCash && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: '#fef2f2', borderRadius: 3, border: '1px solid #fecaca' }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#991b1b' }}>⚠️ Insufficient Cash (Need)</Typography>
                    <Typography variant="h6" sx={{ fontWeight: 900, color: '#dc2626' }}>
                      ฿{(effectiveNetAmount - Number(cashReceived)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                )}

                {isCashError && (
                  <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1, textAlign: 'center', fontWeight: 'bold' }}>{error}</Typography>
                )}
              </Box>
            )}

            {/* Slip Upload (If Transfer) */}
            {paymentMethod === 'TRANSFER' && (
              <Box>
                {!isMobileOrTablet && (
                  <Alert severity="info" sx={{ mb: 2, borderRadius: 3, border: '1px solid', borderColor: 'info.light' }}>
                    💻 <b>Desktop Mode:</b> You can complete checkout without attaching a transfer slip for faster operation (slips can be uploaded or verified later in Dashboard).
                  </Alert>
                )}

                <Box sx={{ bgcolor: isSlipError ? 'error.50' : 'blue.50', p: 3, borderRadius: 4, border: '1px solid', borderColor: isSlipError ? 'error.main' : 'blue.100' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="overline" sx={{ color: isSlipError ? 'error.main' : 'blue.800', fontWeight: 'bold', display: 'block', letterSpacing: 1 }}>
                      {isMobileOrTablet ? 'Transfer Slip Upload * (Required)' : 'Transfer Slip Upload (Optional)'}
                    </Typography>
                    {!isMobileOrTablet && (
                      <CustomButton
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={<CameraAltIcon />}
                        onClick={(e) => { e.stopPropagation(); setWebcamOpen(true); }}
                        sx={{ textTransform: 'none', borderRadius: 2, px: 2, py: 0.5 }}
                      >
                        📷 Open Webcam
                      </CustomButton>
                    )}
                  </Box>

                  <Box
                    onClick={() => fileInputRef.current?.click()}
                    sx={{
                      width: '100%', border: '2px dashed', borderColor: isSlipError ? 'error.main' : 'primary.light',
                      borderRadius: 3, p: 4, display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center', bgcolor: 'white',
                      cursor: 'pointer', transition: 'all 0.2s',
                      '&:hover': { bgcolor: isSlipError ? 'error.50' : 'blue.50', borderColor: isSlipError ? 'error.main' : 'primary.main' }
                    }}
                  >
                    {previewUrl ? (
                      <Box sx={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
                        <img src={previewUrl} alt="Slip Preview" style={{ height: '160px', objectFit: 'contain', borderRadius: '12px' }} />
                      </Box>
                    ) : (
                      <>
                        <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: isSlipError ? 'error.50' : 'blue.50', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                          <CloudUploadIcon color={isSlipError ? 'error' : 'primary'} sx={{ fontSize: 32 }} />
                        </Box>
                        <Typography variant="body1" sx={{ fontWeight: 'bold', color: isSlipError ? 'error.main' : 'text.primary' }}>
                          {isMobileOrTablet ? 'Tap to take a photo or select image' : 'Click to select slip image file (Optional)'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5 }}>PNG, JPG up to 5MB</Typography>
                      </>
                    )}
                    <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleImageChange} />
                  </Box>
                </Box>
                {isSlipError && (
                  <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1, textAlign: 'center', fontWeight: 'bold' }}>{error}</Typography>
                )}
              </Box>
            )}

            <Divider />

            {/* Manager Overrides */}
            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 'bold', mb: 1, display: 'block', letterSpacing: 1 }}>Manager Overrides</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <Box>
                  <CustomButton
                    fullWidth
                    variant={skipPromotion ? 'contained' : 'outlined'}
                    color={skipPromotion ? 'secondary' : 'inherit'}
                    onClick={() => setSkipPromotion(!skipPromotion)}
                    sx={{ height: '100%', py: 1.5, borderRadius: 3, fontWeight: 'bold', color: skipPromotion ? 'black' : 'text.secondary', borderColor: 'grey.300' }}
                  >
                    Skip Promotion
                  </CustomButton>
                </Box>
                <Box>
                  <CustomButton
                    fullWidth
                    variant={specialPrice !== '' ? 'contained' : 'outlined'}
                    color={specialPrice !== '' ? (isSpecialPriceError ? 'error' : 'secondary') : 'inherit'}
                    onClick={() => {
                      setTempSpecialPrice(specialPrice);
                      setShowSpecialPriceModal(true);
                    }}
                    sx={{
                      height: '100%', py: 1.5, borderRadius: 3, fontWeight: 'bold',
                      color: specialPrice !== '' ? (isSpecialPriceError ? 'white' : 'black') : (isSpecialPriceError ? 'error.main' : 'text.secondary'),
                      borderColor: isSpecialPriceError ? 'error.main' : 'grey.300',
                      borderWidth: isSpecialPriceError ? 2 : 1
                    }}
                  >
                    {specialPrice !== '' ? `Special: ฿${specialPrice}` : 'Set Special Price'}
                  </CustomButton>
                  {isSpecialPriceError && (
                    <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1, textAlign: 'center', fontWeight: 'bold' }}>{error}</Typography>
                  )}
                </Box>
              </Box>
            </Box>

            {error && !isSpecialPriceError && !isSlipError && (
              <Box sx={{ p: 2, bgcolor: 'error.50', borderRadius: 2, border: '1px solid', borderColor: 'error.200', textAlign: 'center' }}>
                <Typography variant="body2" color="error">{error}</Typography>
              </Box>
            )}

          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'grey.100', display: 'flex', justifyContent: 'space-between' }}>
          <CustomButton
            onClick={onClose}
            disabled={loading}
            color="error"
            variant="outlined"
            sx={{ fontWeight: 'bold', px: 3, py: 1.5, borderRadius: 3 }}
          >
            CANCEL
          </CustomButton>
          <CustomButton
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading || calculating || (paymentMethod === 'CASH' && (cashReceived === '' || isInsufficientCash))}
            sx={{ fontWeight: 'bold', px: 4, py: 1.5, borderRadius: 3, fontSize: '15px' }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'CONFIRM PAYMENT'}
          </CustomButton>
        </DialogActions>
      </form>

      {/* Special Price Input Modal */}
      <Dialog open={showSpecialPriceModal} onClose={() => setShowSpecialPriceModal(false)} maxWidth="xs" fullWidth classes={{ paper: 'rounded-[24px] overflow-hidden' }}>
        <DialogTitle sx={{ p: { xs: 2, sm: 2.5 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
              <SavingsIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
                Set Special Price
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
                Override total cart amount
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="body2" className="text-slate-500 mb-4">Enter a fixed total price to override the cart amount.</Typography>
          <CustomTextField
            fullWidth
            size="small"
            type="number"
            value={tempSpecialPrice}
            onChange={(e) => setTempSpecialPrice(e.target.value === '' ? '' : Number(e.target.value))}
            error={tempSpecialPrice !== '' && Number(tempSpecialPrice) < 0}
            InputProps={{
              startAdornment: <InputAdornment position="start">฿</InputAdornment>,
            }}
            autoFocus
          />
          {tempSpecialPrice !== '' && Number(tempSpecialPrice) < 0 && (
            <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>Price cannot be negative.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ display: 'flex', justifyContent: 'space-between', px: 3, py: 2, bgcolor: 'grey.50', borderTop: '1px solid', borderColor: 'grey.100' }}>
          <CustomButton
            onClick={() => setShowSpecialPriceModal(false)}
            variant="outlined"
            color="error"
            sx={{ fontWeight: 'bold', px: 3, py: 1, borderRadius: 2 }}
          >
            Cancel
          </CustomButton>
          <CustomButton
            variant="contained"
            color="secondary"
            disabled={tempSpecialPrice !== '' && Number(tempSpecialPrice) < 0}
            onClick={() => {
              setSpecialPrice(tempSpecialPrice);
              setShowSpecialPriceModal(false);
            }}
            sx={{ fontWeight: 'bold', px: 3, py: 1, borderRadius: 2, color: 'black' }}
          >
            Apply Price
          </CustomButton>
        </DialogActions>
      </Dialog>

      {/* Pin Verification Modal for Checkout */}
      {showPinModal && (
        <PinVerificationModal
          open={showPinModal}
          onClose={() => setShowPinModal(false)}
          onVerify={async (pin) => {
            try {
              await executeCheckout(pin);
              // Only close PIN modal if executeCheckout succeeds without throwing an error
              setShowPinModal(false);
            } catch (err) {
              // Re-throw so PinVerificationModal can show the PIN error inside itself
              throw err;
            }
          }}
          title="Manager Authorization"
          description="A Manager PIN is required to authorize the skipped promotion or special price."
        />
      )}

      {/* Webcam Capture Modal for Desktop */}
      {webcamOpen && (
        <WebcamCaptureModal
          open={webcamOpen}
          onClose={() => setWebcamOpen(false)}
          onCapture={(file) => {
            setSlipImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setError('');
          }}
        />
      )}
    </Dialog>
  );
}
