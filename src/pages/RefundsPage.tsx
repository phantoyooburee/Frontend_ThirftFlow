import React, { useState } from 'react';
import {
  Box, Typography, Paper, IconButton,
  InputAdornment, Snackbar, Alert, Divider,
  Tabs, Tab
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HistoryIcon from '@mui/icons-material/History';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import { CustomTextField, CustomButton } from '../components';
import { posService } from '../services/posService';
import { PinVerificationModal, RefundSummaryModal } from '../modals';
import { SalesHistoryTab } from './sales/SalesHistoryTab';

import type { OrderData, RefundableItem } from '../types/pos';

export default function RefundsPage() {
  const [tabIndex, setTabIndex] = useState(0);
  const [searchReceipt, setSearchReceipt] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<OrderData | null>(null);

  // Refund selections: map of productId to quantity
  const [refundSelections, setRefundSelections] = useState<Record<number, number>>({});
  const [refundReason, setRefundReason] = useState('');

  // UI states
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [pinModalOpen, setPinModalOpen] = useState(false);

  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [approvedBy, setApprovedBy] = useState<{ name: string; roleName: string } | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchReceipt.trim()) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const result = await posService.searchOrderByReceipt(searchReceipt.trim());
      if ((result.result as any)?.value === 'F' || !result.data) {
        setErrorMsg(typeof result.data === 'string' ? result.data : 'Order not found');
        setOrderData(null);
      } else {
        setOrderData(result.data);
        setRefundSelections({});
        setRefundReason('');
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || 'Error searching for receipt';
      setErrorMsg(msg);
      setOrderData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateRefundFromHistory = async (receiptNo: string) => {
    setTabIndex(1);
    setSearchReceipt(receiptNo);
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await posService.searchOrderByReceipt(receiptNo.trim());
      if ((result.result as any)?.value === 'F' || !result.data) {
        setErrorMsg(typeof result.data === 'string' ? result.data : 'Order not found');
        setOrderData(null);
      } else {
        setOrderData(result.data);
        setRefundSelections({});
        setRefundReason('');
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || 'Error searching for receipt';
      setErrorMsg(msg);
      setOrderData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleIncrement = (item: RefundableItem) => {
    const currentQty = refundSelections[item.productId] || 0;
    if (currentQty < item.remainingRefundable) {
      setRefundSelections({
        ...refundSelections,
        [item.productId]: currentQty + 1
      });
    }
  };

  const handleDecrement = (productId: number) => {
    const currentQty = refundSelections[productId] || 0;
    if (currentQty > 0) {
      setRefundSelections({
        ...refundSelections,
        [productId]: currentQty - 1
      });
    }
  };

  const getTotalRefundQty = () => {
    return Object.values(refundSelections).reduce((sum, qty) => sum + qty, 0);
  };

  const handleProcessRefund = () => {
    if (getTotalRefundQty() === 0) {
      setErrorMsg('Please select at least one item to refund.');
      return;
    }
    if (!refundReason.trim()) {
      setErrorMsg('Please provide a reason for the refund.');
      return;
    }
    // Open pin modal to authorize
    setPinModalOpen(true);
  };

  const submitRefund = async (pin: string) => {
    if (!orderData) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const itemsPayload = Object.entries(refundSelections)
        .filter(([_, qty]) => qty > 0)
        .map(([productId, qty]) => ({
          productId: Number(productId),
          quantity: qty
        }));

      const payload = {
        originalOrderId: orderData.orderId,
        reason: refundReason.trim(),
        managerPin: pin,
        items: itemsPayload
      };

      const result = await posService.processRefund(payload);
      if ((result.result as any)?.value === 'F') {
        throw new Error(typeof result.data === 'string' ? result.data : 'Refund failed');
      }

      const approvedByInfo = result.data?.approvedBy || result.data?.ApprovedBy || null;
      setApprovedBy(approvedByInfo);
      setSuccessMsg('Refund processed successfully!');
      setSummaryModalOpen(true);

    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || typeof err.response?.data?.data === 'string'
        ? err.response.data.data
        : err.message || 'Error processing refund';
      setErrorMsg(msg);

      if (msg.toLowerCase().includes('pin') || msg.toLowerCase().includes('unauthorized')) {
        throw new Error(msg); // Let PinModal handle the error display
      }
    } finally {
      setLoading(false);
      setPinModalOpen(false);
    }
  };

  const handleCloseSummary = () => {
    setSummaryModalOpen(false);
    setOrderData(null);
    setSearchReceipt('');
    setRefundSelections({});
    setRefundReason('');
    setApprovedBy(null);
  };

  return (
    <Box className="w-full">

      <Box className="max-w-7xl mx-auto">
        <Box className="mb-6">
          <Typography variant="h4" className="font-black text-slate-800 flex items-center gap-3">
            <ReceiptLongIcon fontSize="large" color="primary" />
            Orders & Refunds
          </Typography>
          <Typography variant="body1" className="text-slate-500 mt-1">
            Manage store transactions, review sales history, re-print receipts, and process product refunds.
          </Typography>
        </Box>

        <Paper className="mb-6 rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
          <Tabs
            value={tabIndex}
            onChange={(_e, val) => setTabIndex(val)}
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
            <Tab icon={<HistoryIcon className="mr-2 text-amber-600" />} iconPosition="start" label="Sales History" />
            <Tab icon={<KeyboardReturnIcon className="mr-2 text-emerald-600" />} iconPosition="start" label="Process Refund" />
          </Tabs>
        </Paper>

        {tabIndex === 0 && (
          <SalesHistoryTab onInitiateRefund={handleInitiateRefundFromHistory} />
        )}

        {tabIndex === 1 && (
          <Box>
            {!orderData ? (
              /* Search State */
              <Paper elevation={0} className="p-8 md:p-12 rounded-3xl border border-slate-200 flex flex-col items-center justify-center min-h-[400px]">
                <div className="bg-slate-100 p-6 rounded-full mb-6">
                  <SearchIcon sx={{ fontSize: 64 }} className="text-primary" />
                </div>
                <Typography variant="h5" className="font-bold text-primary mb-2 primary">
                  Find Receipt
                </Typography>
                <Typography variant="body1" className="text-slate-500 mb-8 text-center max-w-md">
                  Enter the receipt number to view the original transaction and process a refund.
                </Typography>

                <form onSubmit={handleSearch} className="w-full max-w-md flex flex-col sm:flex-row gap-3">
                  <CustomTextField
                    fullWidth
                    placeholder="e.g. REC-20260630-0028"
                    value={searchReceipt}
                    onChange={(e) => setSearchReceipt(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <ReceiptLongIcon className="text-slate-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <CustomButton
                    type="submit"
                    variant="contained"
                    disabled={loading || !searchReceipt.trim()}
                    className="px-8 whitespace-nowrap w-full sm:w-auto py-3 sm:py-2"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </CustomButton>
                </form>
              </Paper>
            ) : (
              /* Refund Details State */
              <Box className="space-y-6">
                <Box className="flex items-center justify-between mb-2">
                  <CustomButton
                    variant="outlined"
                    color="inherit"
                    onClick={() => setOrderData(null)}
                    startIcon={<ArrowBackIcon />}
                    className="border-slate-300 text-slate-600 hover:bg-slate-100"
                  >
                    Back to Search
                  </CustomButton>
                </Box>

                <Paper elevation={0} className="p-6 rounded-3xl border border-slate-200">
                  {/* Order Header */}
                  <Box className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6">
                    <div>
                      <Typography variant="h6" className="font-bold text-slate-800">
                        Receipt: {orderData.receiptNumber}
                      </Typography>
                      <Typography variant="body2" className="text-slate-500 mt-1">
                        Date: {new Date(orderData.createdAt).toLocaleString()}
                      </Typography>
                      {orderData.branchName && (
                        <Typography variant="body2" className="text-slate-600 font-medium mt-1">
                          Branch: <span className="font-bold text-slate-800">{orderData.branchName}</span>
                          {orderData.posShiftId && <span className="text-xs text-slate-400 font-mono ml-2">({`Shift #${orderData.posShiftId}`})</span>}
                        </Typography>
                      )}
                      {orderData.employeeName && (
                        <Typography variant="body2" className="text-slate-500 mt-0.5">
                          Cashier / Seller: <span className="font-semibold text-slate-700">{orderData.employeeName}</span>
                        </Typography>
                      )}
                    </div>
                    <div className="md:text-right">
                      <Typography variant="body2" className="text-slate-500 font-medium uppercase tracking-wider">
                        Original Net Total
                      </Typography>
                      <Typography variant="h5" className="font-black text-primary">
                        ฿{orderData.netAmount.toLocaleString()}
                      </Typography>
                    </div>
                  </Box>

                  <Divider className="my-6" />

                  {/* Items List */}
                  <Typography variant="subtitle1" className="font-bold text-slate-800 mb-4 uppercase tracking-wider">
                    Eligible Items for Refund
                  </Typography>

                  <div className="space-y-4 max-h-[calc(100vh-500px)] min-h-[150px] overflow-y-auto pr-2">
                    {orderData.items.map((item) => {
                      const currentQty = refundSelections[item.productId] || 0;
                      const isEligible = item.remainingRefundable > 0;

                      return (
                        <Box
                          key={item.productId}
                          className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border ${isEligible ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50 opacity-60'}`}
                        >
                          <div className="flex-1 mb-4 md:mb-0">
                            <Typography className="font-bold text-slate-800">{item.name}</Typography>
                            <div className="flex items-center gap-4 mt-1">
                              <Typography variant="body2" className="text-slate-500">
                                SKU: {item.sku}
                              </Typography>
                              <Typography variant="body2" className="text-slate-500">
                                Refund Value: <span className="font-semibold text-red-600">฿{(item.effectiveUnitPrice ?? item.unitPrice).toLocaleString()}</span>
                                {(item.effectiveUnitPrice !== undefined && item.effectiveUnitPrice !== item.unitPrice) && (
                                  <span className="line-through text-slate-400 ml-1">฿{item.unitPrice.toLocaleString()}</span>
                                )}
                              </Typography>
                            </div>
                            {item.refundedQuantity > 0 && (
                              <Typography variant="caption" className="text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-md mt-2 inline-block">
                                Already Refunded: {item.refundedQuantity}
                              </Typography>
                            )}
                          </div>

                          {/* Quantity Controller */}
                          <div className="flex items-center gap-6">
                            <div className="text-right hidden md:block">
                              <Typography variant="caption" className="text-slate-400 block">Remaining</Typography>
                              <Typography className="font-bold text-slate-700">{item.remainingRefundable} pcs</Typography>
                            </div>

                            <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                              <IconButton
                                size="small"
                                onClick={() => handleDecrement(item.productId)}
                                disabled={currentQty === 0 || !isEligible}
                                className="bg-white shadow-sm border border-slate-200 hover:bg-slate-100"
                              >
                                <RemoveIcon fontSize="small" />
                              </IconButton>

                              <Typography className="font-bold min-w-[24px] text-center">
                                {currentQty}
                              </Typography>

                              <IconButton
                                size="small"
                                onClick={() => handleIncrement(item)}
                                disabled={currentQty >= item.remainingRefundable || !isEligible}
                                className="bg-primary text-white hover:bg-primary-dark shadow-sm disabled:bg-slate-200 disabled:text-slate-400"
                              >
                                <AddIcon fontSize="small" />
                              </IconButton>
                            </div>
                          </div>
                        </Box>
                      );
                    })}

                    {orderData.items.every(i => i.remainingRefundable === 0) && (
                      <Box className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-center">
                        <Typography className="text-amber-700 font-bold">
                          All items in this receipt have already been refunded.
                        </Typography>
                      </Box>
                    )}
                  </div>

                  <Divider className="my-6" />

                  {/* Reason & Submit */}
                  <Box className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <Typography variant="subtitle2" className="font-bold text-slate-700 mb-2">
                      Reason for Refund
                    </Typography>
                    <CustomTextField
                      fullWidth
                      multiline
                      rows={2}
                      placeholder="e.g., Defective item, customer changed mind..."
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      className="mb-6 bg-white"
                    />

                    <Box className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
                      <div className="flex items-center justify-between sm:justify-start bg-white sm:bg-transparent p-3.5 sm:p-0 rounded-xl border sm:border-0 border-slate-200 shadow-sm sm:shadow-none">
                        <Typography className="font-medium text-slate-600">
                          Total Items Selected:
                        </Typography>
                        <span className="font-black text-xl text-red-500 sm:ml-2">{getTotalRefundQty()}</span>
                      </div>

                      <CustomButton
                        variant="contained"
                        color="primary"
                        size="large"
                        onClick={handleProcessRefund}
                        disabled={getTotalRefundQty() === 0 || loading}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-xl shadow-lg font-bold"
                      >
                        Process Refund
                      </CustomButton>
                    </Box>
                  </Box>

                </Paper>
              </Box>
            )}
          </Box>
        )}
      </Box>

      <PinVerificationModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onVerify={submitRefund}
        title="Manager Approval"
        description="Please enter a Manager PIN to authorize this refund."
      />

      <RefundSummaryModal
        open={summaryModalOpen}
        onClose={handleCloseSummary}
        orderData={orderData}
        refundSelections={refundSelections}
        reason={refundReason}
        approvedBy={approvedBy}
      />

      <Snackbar
        open={!!errorMsg || !!successMsg}
        autoHideDuration={4000}
        onClose={() => { setErrorMsg(''); setSuccessMsg(''); }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => { setErrorMsg(''); setSuccessMsg(''); }}
          severity={errorMsg ? "error" : "success"}
          variant="filled"
          sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}
        >
          {errorMsg || successMsg}
        </Alert>
      </Snackbar>

    </Box>
  );
}
