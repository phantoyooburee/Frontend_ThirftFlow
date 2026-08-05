import React, { useState, useEffect } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, MenuItem, Stack, Snackbar, Alert } from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import AllInboxIcon from '@mui/icons-material/AllInbox';
import { CustomButton, CustomTextField, CustomModal } from '../../components';
import { PinVerificationModal } from '../../modals/PinVerificationModal';
import { inventoryService } from '../../services/inventoryService';
import type { ProductLotResponse, SupplierResponse } from '../../types/inventory';

const COLOR_OPTIONS = [
  { label: 'ดำ (Black)', value: 'ดำ', hex: '#1e293b' },
  { label: 'แดง (Red)', value: 'แดง', hex: '#ef4444' },
  { label: 'น้ำเงิน (Blue)', value: 'น้ำเงิน', hex: '#3b82f6' },
  { label: 'ขาว (White)', value: 'ขาว', hex: '#f8fafc', border: '#cbd5e1' },
  { label: 'เขียว (Green)', value: 'เขียว', hex: '#22c55e' },
  { label: 'เหลือง (Yellow)', value: 'เหลือง', hex: '#eab308' },
  { label: 'เทา (Gray)', value: 'เทา', hex: '#64748b' },
  { label: 'ชมพู (Pink)', value: 'ชมพู', hex: '#ec4899' },
  { label: 'ส้ม (Orange)', value: 'ส้ม', hex: '#f97316' },
  { label: 'ม่วง (Purple)', value: 'ม่วง', hex: '#a855f7' },
  { label: 'น้ำตาล (Brown)', value: 'น้ำตาล', hex: '#78350f' },
];

const getColorHex = (val?: string) => {
  if (!val) return 'transparent';
  const found = COLOR_OPTIONS.find(c => c.value === val || c.value.toLowerCase() === val.toLowerCase() || c.label.toLowerCase().includes(val.toLowerCase()));
  if (found) return found.hex;
  const map: Record<string, string> = {
    black: '#1e293b', red: '#ef4444', blue: '#3b82f6', white: '#f8fafc',
    green: '#22c55e', yellow: '#eab308', gray: '#64748b', grey: '#64748b',
    pink: '#ec4899', orange: '#f97316', purple: '#a855f7', brown: '#78350f'
  };
  return map[val.toLowerCase()] || '#cbd5e1';
};

export const ProductLotsTab: React.FC = () => {
  const [lots, setLots] = useState<ProductLotResponse[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [supplierId, setSupplierId] = useState<number | ''>('');
  const [lotName, setLotName] = useState('');
  const [colorTag, setColorTag] = useState('');
  const [totalLotCost, setTotalLotCost] = useState<number | ''>('');
  const [receivedQuantity, setReceivedQuantity] = useState<number | ''>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [pendingAction, setPendingAction] = useState<{ type: 'edit' | 'toggle', id: number } | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  const activeUsedColors = new Set(
    lots
      .filter(l => l.isActive && l.colorTag && l.id !== editingId)
      .map(l => l.colorTag!.trim())
  );

  const availableColors = COLOR_OPTIONS.filter(c => !activeUsedColors.has(c.value));

  const loadData = async () => {
    setLoading(true);
    try {
      const [lotsData, supData] = await Promise.all([
        inventoryService.getProductLots(),
        inventoryService.getSuppliers()
      ]);
      setLots(lotsData.data);
      setSuppliers(supData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setSupplierId('');
    setLotName('');
    setColorTag('');
    setTotalLotCost('');
    setReceivedQuantity('');
    setErrors({});
    setFormOpen(true);
  };

  const handleOpenEdit = (lot: ProductLotResponse) => {
    setEditingId(lot.id);
    setSupplierId(lot.supplierId || '');
    setLotName(lot.lotName);
    setColorTag(lot.colorTag || '');
    setTotalLotCost(lot.totalLotCost);
    setReceivedQuantity(lot.receivedQuantity);
    setErrors({});
    setFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (supplierId === '') newErrors.supplierId = 'Supplier is required';
    if (!lotName.trim()) newErrors.lotName = 'Lot Name is required';
    if (totalLotCost === '') newErrors.totalLotCost = 'Total Cost is required';
    if (receivedQuantity === '') newErrors.receivedQuantity = 'Received Quantity is required';
    else if (Number(receivedQuantity) <= 0) newErrors.receivedQuantity = 'Quantity must be at least 1';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    if (editingId) {
      setPendingAction({ type: 'edit', id: editingId });
      setPinOpen(true);
    } else {
      handleAddSubmit();
    }
  };

  const handleAddSubmit = async () => {
    try {
      await inventoryService.createProductLot({
        supplierId: supplierId ? Number(supplierId) : undefined,
        lotName,
        colorTag,
        totalLotCost: Number(totalLotCost),
        receivedQuantity: Number(receivedQuantity)
      });
      setFormOpen(false);
      loadData();
      setSnackbar({ open: true, message: 'Product lot created successfully!', severity: 'success' });
    } catch (err: any) {
      const msg = err.response?.data?.data || err.response?.data?.message || err.message || 'Error creating lot';
      setSnackbar({ open: true, message: msg, severity: 'error' });
      setErrors({ lotName: msg });
    }
  };

  const handlePinVerify = async (pin: string) => {
    if (!pendingAction) return;
    try {
      if (pendingAction.type === 'edit') {
        await inventoryService.updateProductLot(pendingAction.id, {
          supplierId: supplierId ? Number(supplierId) : undefined,
          lotName,
          colorTag,
          totalLotCost: Number(totalLotCost),
          receivedQuantity: Number(receivedQuantity)
        }, pin);
        setSnackbar({ open: true, message: 'Product lot updated successfully!', severity: 'success' });
      } else if (pendingAction.type === 'toggle') {
        await inventoryService.toggleProductLotActive(pendingAction.id, pin);
        setSnackbar({ open: true, message: 'Product lot status updated!', severity: 'success' });
      }
      setPinOpen(false);
      setFormOpen(false);
      setPendingAction(null);
      loadData();
    } catch (err: any) {
      const msg = err.response?.data?.data || err.response?.data?.message || err.message || 'Operation failed';
      setSnackbar({ open: true, message: msg, severity: 'error' });
      setErrors({ lotName: msg });
    }
  };

  const handleToggle = (id: number) => {
    setPendingAction({ type: 'toggle', id });
    setPinOpen(true);
  };

  const getSupplierName = (id?: number) => {
    if (!id) return '-';
    return suppliers.find(s => s.id === id)?.name || id;
  };

  const activeSuppliers = suppliers.filter(s => s.isActive);
  const currentSupplier = suppliers.find(s => s.id === supplierId);
  const displaySuppliers = editingId && currentSupplier && !currentSupplier.isActive
    ? [...activeSuppliers, currentSupplier] : activeSuppliers;

  return (
    <Box className="w-full space-y-6">
      {/* Filter and Action Control Card */}
      <Paper className="p-4 rounded-2xl shadow-sm border border-slate-200 bg-white flex flex-col sm:flex-row justify-between items-center gap-4">
        <Box>
          <Typography variant="body2" color="text.secondary" className="font-medium">
            Manage product batches, costs, supplier origins, and color tags.
          </Typography>
        </Box>
        <CustomButton variant="contained" color="primary" onClick={handleOpenAdd} className="w-full sm:w-auto whitespace-nowrap px-5 py-2 rounded-xl font-bold shadow-sm hover:shadow transition-all">
          + Add Product Lot
        </CustomButton>
      </Paper>

      {/* Product Lots Table with Header Bar */}
      <Paper elevation={0} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        <Box className="p-4 bg-amber-50/60 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-extrabold text-amber-900 flex items-center gap-2">
            <AllInboxIcon className="text-amber-600" />
            Product Lots List ({lots.length} records)
          </Typography>
        </Box>

        <TableContainer sx={{ width: '100%', overflowX: 'auto', maxHeight: 'calc(100vh - 360px)' }}>
          <Table stickyHeader sx={{ minWidth: 900 }} aria-label="sticky table">
            <TableHead>
              <TableRow sx={{ '& th': { bgcolor: '#f8fafc', fontWeight: 'bold', color: '#334155' } }}>
                <TableCell>Lot Name</TableCell>
                <TableCell>Color Tag</TableCell>
                <TableCell>Supplier</TableCell>
                <TableCell className="text-right">Cost (THB)</TableCell>
                <TableCell className="text-right">Qty</TableCell>
                <TableCell className="text-right">Cost/Unit</TableCell>
                <TableCell className="text-center">Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lots.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.lotName}</TableCell>
                  <TableCell>
                    {row.colorTag ? (
                      <Box className="flex items-center gap-2">
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            backgroundColor: getColorHex(row.colorTag),
                            border: row.colorTag === 'ขาว' || row.colorTag === 'white' ? '1px solid #cbd5e1' : '1px solid rgba(0,0,0,0.1)'
                          }}
                        />
                        <span>{row.colorTag}</span>
                      </Box>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>{getSupplierName(row.supplierId)}</TableCell>
                  <TableCell align="right">{row.totalLotCost.toLocaleString()}</TableCell>
                  <TableCell align="right">{row.receivedQuantity.toLocaleString()}</TableCell>
                  <TableCell align="right">{row.costPerUnit.toLocaleString()}</TableCell>
                  <TableCell align="center">
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10.5px',
                        borderRadius: '9999px',
                        backgroundColor: row.isActive ? '#F0FDF4' : '#F1F5F9',
                        color: row.isActive ? '#166534' : '#475569',
                        border: `1px solid ${row.isActive ? '#BBF7D0' : '#E2E8F0'}`,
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
                          backgroundColor: row.isActive ? '#22C55E' : '#94A3B8'
                        }}
                      />
                      {row.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>

                  <TableCell align="right">
                    <IconButton onClick={() => handleOpenEdit(row)} color="primary" size="small">
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton onClick={() => handleToggle(row.id)} color={row.isActive ? 'error' : 'success'} size="small">
                      {row.isActive ? <ToggleOffIcon fontSize="small" /> : <ToggleOnIcon fontSize="small" />}
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {lots.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={8} align="center" className="py-8 text-slate-500">
                    No product lots found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <CustomModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
              <AllInboxIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
                {editingId ? 'Edit Product Lot' : 'Add Product Lot'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
                Inventory Product Lots
              </Typography>
            </Box>
          </Box>
        }
        onSubmit={handleFormSubmit}
        actions={
          <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
            <CustomButton variant="outlined" color="error" onClick={() => setFormOpen(false)}>Cancel</CustomButton>
            <CustomButton variant="contained" color="primary" type="submit">Save</CustomButton>
          </Stack>
        }
      >
        <CustomTextField
          select
          label="Supplier"
          fullWidth
          required
          value={supplierId}
          onChange={(e) => setSupplierId(Number(e.target.value))}
          error={!!errors.supplierId}
          helperText={errors.supplierId}
        >
          {displaySuppliers.map(s => (
            <MenuItem key={s.id} value={s.id}>
              {s.name} {s.isActive ? '' : '(Inactive)'}
            </MenuItem>
          ))}
        </CustomTextField>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 1 }}>
          <CustomTextField
            label="Lot Name"
            fullWidth
            required
            value={lotName}
            onChange={(e) => {
              setLotName(e.target.value);
              if (errors.lotName) setErrors((prev) => ({ ...prev, lotName: '' }));
            }}
            placeholder="e.g. Lot A1 (T-Shirts)"
            error={!!errors.lotName}
            helperText={errors.lotName}
          />
          <CustomTextField
            select
            label="Color Tag (Optional)"
            fullWidth
            value={colorTag}
            onChange={(e) => setColorTag(e.target.value)}
          >
            <MenuItem value="">None / No Color</MenuItem>
            {availableColors.map((color) => (
              <MenuItem key={color.value} value={color.value}>
                <Box className="flex items-center gap-2">
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      backgroundColor: color.hex,
                      border: color.border ? `1px solid ${color.border}` : '1px solid rgba(0,0,0,0.1)'
                    }}
                  />
                  <span>{color.label}</span>
                </Box>
              </MenuItem>
            ))}
            {colorTag && !availableColors.some(c => c.value === colorTag) && (
              <MenuItem value={colorTag}>
                <Box className="flex items-center gap-2">
                  <Box sx={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: getColorHex(colorTag), border: '1px solid rgba(0,0,0,0.1)' }} />
                  <span>{colorTag} (Current)</span>
                </Box>
              </MenuItem>
            )}
          </CustomTextField>
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 1 }}>
          <CustomTextField
            label="Total Cost (THB)"
            type="number"
            fullWidth
            required
            value={totalLotCost}
            onChange={(e) => setTotalLotCost(e.target.value === '' ? '' : Number(e.target.value))}
            error={!!errors.totalLotCost}
            helperText={errors.totalLotCost}
          />
          <CustomTextField
            label="Received Quantity"
            type="number"
            fullWidth
            required
            value={receivedQuantity}
            onChange={(e) => setReceivedQuantity(e.target.value === '' ? '' : Number(e.target.value))}
            InputProps={{ inputProps: { min: 1 } }}
            error={!!errors.receivedQuantity}
            helperText={errors.receivedQuantity}
          />
        </Stack>
      </CustomModal>

      <PinVerificationModal
        open={pinOpen}
        onClose={() => setPinOpen(false)}
        onVerify={handlePinVerify}
        cancelLabel={pendingAction?.type === 'edit' ? 'Back' : 'Cancel'}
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
