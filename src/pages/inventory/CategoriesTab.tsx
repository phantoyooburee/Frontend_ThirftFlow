import React, { useState, useEffect } from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Stack, Snackbar, Alert } from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import CategoryIcon from '@mui/icons-material/Category';
import { CustomButton, CustomTextField, CustomModal } from '../../components';
import { PinVerificationModal } from '../../modals/PinVerificationModal';
import { inventoryService } from '../../services/inventoryService';
import type { CategoryResponse } from '../../types/inventory';

export const CategoriesTab: React.FC = () => {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [prefix, setPrefix] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pin Action state
  const [pendingAction, setPendingAction] = useState<{ type: 'edit' | 'toggle', id: number } | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await inventoryService.getCategories();
      setCategories(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setPrefix('');
    setErrors({});
    setFormOpen(true);
  };

  const handleOpenEdit = (cat: CategoryResponse) => {
    setEditingId(cat.id);
    setName(cat.name);
    setPrefix(cat.prefix);
    setErrors({});
    setFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Category Name is required';
    if (!prefix.trim()) newErrors.prefix = 'Prefix is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    if (editingId) {
      // Trigger PIN modal for edit
      setPendingAction({ type: 'edit', id: editingId });
      setPinOpen(true);
    } else {
      // Add doesn't need PIN usually, just create
      handleAddSubmit();
    }
  };

  const handleAddSubmit = async () => {
    try {
      await inventoryService.createCategory({ name, prefix });
      setFormOpen(false);
      loadCategories();
      setSnackbar({ open: true, message: 'Category created successfully!', severity: 'success' });
    } catch (err: any) {
      const msg = err.response?.data?.data || err.response?.data?.message || err.message || 'Error creating category';
      setSnackbar({ open: true, message: msg, severity: 'error' });
      setErrors({ name: msg });
    }
  };

  const handlePinVerify = async (pin: string) => {
    if (!pendingAction) return;

    try {
      if (pendingAction.type === 'edit') {
        await inventoryService.updateCategory(pendingAction.id, { name, prefix }, pin);
        setSnackbar({ open: true, message: 'Category updated successfully!', severity: 'success' });
      } else if (pendingAction.type === 'toggle') {
        await inventoryService.toggleCategoryActive(pendingAction.id, pin);
        setSnackbar({ open: true, message: 'Category status updated!', severity: 'success' });
      }

      setPinOpen(false);
      setFormOpen(false);
      setPendingAction(null);
      loadCategories();
    } catch (err: any) {
      const msg = err.response?.data?.data || err.response?.data?.message || err.message || 'Operation failed';
      setSnackbar({ open: true, message: msg, severity: 'error' });
      setErrors({ name: msg });
    }
  };

  const handleToggle = (id: number) => {
    setPendingAction({ type: 'toggle', id });
    setPinOpen(true);
  };

  return (
    <Box className="w-full space-y-6">
      {/* Filter and Action Control Card */}
      <Paper className="p-4 rounded-2xl shadow-sm border border-slate-200 bg-white flex flex-col sm:flex-row justify-between items-center gap-4">
        <Box>
          <Typography variant="body2" color="text.secondary" className="font-medium">
            Manage product classification categories and barcode prefixes.
          </Typography>
        </Box>
        <CustomButton variant="contained" color="primary" onClick={() => handleOpenAdd()} className="w-full sm:w-auto whitespace-nowrap px-5 py-2 rounded-xl font-bold shadow-sm hover:shadow transition-all">
          + Add Category
        </CustomButton>
      </Paper>

      {/* Categories Table with Header Bar */}
      <Paper elevation={0} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
        <Box className="p-4 bg-slate-50/80 border-b border-slate-200 flex justify-between items-center">
          <Typography variant="subtitle1" className="font-bold text-slate-800 flex items-center gap-2">
            <CategoryIcon className="text-primary" />
            Categories List ({categories.length} records)
          </Typography>
        </Box>

        <TableContainer sx={{ width: '100%', overflowX: 'auto', maxHeight: 'calc(100vh - 360px)' }}>
          <Table stickyHeader sx={{ minWidth: 600 }} aria-label="sticky table">
            <TableHead>
              <TableRow sx={{ '& th': { bgcolor: '#f8fafc', fontWeight: 'bold', color: '#334155' } }}>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Prefix</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.id}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.prefix}</TableCell>
                  <TableCell>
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
              {categories.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={5} align="center" className="py-8 text-slate-500">
                    No categories found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add/Edit Form Modal */}
      <CustomModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
              <CategoryIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
                {editingId ? 'Edit Category' : 'Add Category'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
                Inventory Product Categories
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
          label="Category Name"
          fullWidth
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          placeholder="e.g. T-Shirt"
          error={!!errors.name}
          helperText={errors.name}
        />
        <CustomTextField
          label="Prefix (for SKU)"
          fullWidth
          required
          value={prefix}
          onChange={(e) => {
            setPrefix(e.target.value.toUpperCase());
            if (errors.prefix) setErrors((prev) => ({ ...prev, prefix: '' }));
          }}
          placeholder="e.g. TSH"
          error={!!errors.prefix}
          helperText={errors.prefix}
        />
      </CustomModal>

      {/* PIN Modal */}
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
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} variant="filled" sx={{ width: '100%', borderRadius: 2.5, boxShadow: 4, fontWeight: 'bold' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
