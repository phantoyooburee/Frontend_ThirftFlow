import React, { useState, useEffect, useRef } from 'react';
import {
  MenuItem, Box, Typography, Accordion, AccordionSummary, AccordionDetails,
  FormControlLabel, Radio, RadioGroup, FormControl, FormLabel, Stack, Snackbar, Alert
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { CustomModal, CustomTextField, CustomButton } from '../components';
import type { CategoryResponse, ProductLotResponse } from '../types/inventory';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import Inventory2Icon from '@mui/icons-material/Inventory2';

export interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any, addAnother: boolean) => void;
  mode: 'add' | 'edit';
  initialData?: any;
  categories: CategoryResponse[];
  productLots: ProductLotResponse[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  open, onClose, onSubmit, mode, initialData, categories, productLots
}) => {
  const [step, setStep] = useState(1);
  const [isAddAnother, setIsAddAnother] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form State
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [productLotId, setProductLotId] = useState<number | ''>('');
  const [isGenericSKU, setIsGenericSKU] = useState<boolean>(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [sellingPrice, setSellingPrice] = useState<number | ''>('');
  const [initialQuantity, setInitialQuantity] = useState<number | ''>(1);
  const [detail, setDetail] = useState('');
  const [width, setWidth] = useState<number | ''>('');
  const [length, setLength] = useState<number | ''>('');
  const [neckTag, setNeckTag] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialData) {
        setCategoryId(initialData.categoryId || '');
        setProductLotId(initialData.productLotId || '');
        setIsGenericSKU(!!initialData.isGenericSKU);
        setName(initialData.name || '');
        setSku(initialData.sku || '');
        setSellingPrice(initialData.sellingPrice || '');
        setDetail(initialData.detail || '');
        setWidth(initialData.width || '');
        setLength(initialData.length || '');
        setNeckTag(initialData.neckTag || '');
        setPreviewUrl(initialData.imageUrl || '');
        setStep(1); // Or default to 1
      } else {
        // Reset form for add
        setStep(1);
        setCategoryId('');
        setProductLotId('');
        setIsGenericSKU(false);
        setName('');
        setSku('');
        setSellingPrice('');
        setInitialQuantity(1);
        setDetail('');
        setWidth('');
        setLength('');
        setNeckTag('');
        setImageFile(null);
        setPreviewUrl('');
        setErrors({});
      }
    }
  }, [open, mode, initialData]);

  // Handle unique item lock
  useEffect(() => {
    if (mode === 'add' && !isGenericSKU) {
      setInitialQuantity(1);
    }
  }, [isGenericSKU, mode]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleNext = () => {
    if (categoryId === '' || productLotId === '') {
      setErrorMsg('Please select Category and Product Lot.');
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = (e?: React.FormEvent, forceAddAnother: boolean = false) => {
    if (e) e.preventDefault();
    if (step === 1) return; // Prevent enter key on step 1 from submitting

    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Product Name is required';
    if (sellingPrice === '') newErrors.sellingPrice = 'Selling Price is required';
    else if (Number(sellingPrice) <= 0) newErrors.sellingPrice = 'Selling Price must be greater than 0';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    const payload: any = {
      categoryId: Number(categoryId),
      productLotId: Number(productLotId),
      name,
      sellingPrice: Number(sellingPrice),
      isGenericSKU,
      detail,
      neckTag,
    };

    if (width !== '') payload.width = Number(width);
    if (length !== '') payload.length = Number(length);
    if (imageFile) payload.imageFile = imageFile;

    if (mode === 'add') {
      if (sku) payload.sku = sku;
      payload.initialQuantity = Number(initialQuantity);
    }

    onSubmit(payload, forceAddAnother || isAddAnother);

    if (forceAddAnother || isAddAnother) {
      setName('');
      setSku('');
      setSellingPrice('');
      setInitialQuantity(1);
      setDetail('');
      setWidth('');
      setLength('');
      setNeckTag('');
      setImageFile(null);
      setPreviewUrl('');
      setErrors({});
    }

    setIsAddAnother(false); // Reset
  };

  const activeCategories = mode === 'add' ? categories.filter(c => c.isActive) : categories;
  const activeLots = mode === 'add' ? productLots.filter(l => l.isActive) : productLots;

  // Find the inactive names if the current value points to an inactive one
  const currentCategory = categories.find(c => c.id === categoryId);
  const currentLot = productLots.find(l => l.id === productLotId);

  // Merge the active ones with the currently selected one (in case it's inactive)
  const displayCategories = mode === 'edit' && currentCategory && !currentCategory.isActive
    ? [...activeCategories, currentCategory] : activeCategories;

  const displayLots = mode === 'edit' && currentLot && !currentLot.isActive
    ? [...activeLots, currentLot] : activeLots;

  const actions = (
    <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
      {step === 2 ? (
        <CustomButton variant="outlined" color="error" onClick={handleBack} type="button">
          Back
        </CustomButton>
      ) : (
        <CustomButton variant="outlined" color="error" onClick={onClose} type="button">
          Cancel
        </CustomButton>
      )}

      {step === 1 && (
        <CustomButton key="next" variant="contained" color="primary" onClick={handleNext} type="button">
          Next Step
        </CustomButton>
      )}
      {step === 2 && (
        <Stack direction="row" spacing={2}>
          {mode === 'add' && (
            <CustomButton
              key="submit-another"
              variant="outlined"
              color="primary"
              onClick={(e) => { setIsAddAnother(true); handleSubmit(e, true); }}
            >
              Save & Add Another
            </CustomButton>
          )}
          <CustomButton
            key="submit"
            variant="contained"
            color="primary"
            onClick={(e) => { setIsAddAnother(false); handleSubmit(e, false); }}
          >
            {mode === 'add' ? 'Save & Close' : 'Update Product'}
          </CustomButton>
        </Stack>
      )}
    </Stack>
  );

  return (
    <CustomModal
      open={open}
      onClose={onClose}
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <Inventory2Icon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              {mode === 'add' ? 'Add New Product' : 'Edit Product'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Step {step} of 2: {step === 1 ? 'Product Setup' : 'Product Details'}
            </Typography>
          </Box>
        </Box>
      }
      actions={actions}
      onSubmit={handleSubmit}
      maxWidth="sm"
    >
      {step === 1 && (
        <Stack spacing={3}>
          <CustomTextField
            select
            fullWidth
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            required
          >
            {displayCategories.map(c => (
              <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
            ))}
          </CustomTextField>

          <CustomTextField
            select
            fullWidth
            label="Product Lot"
            value={productLotId}
            onChange={(e) => setProductLotId(Number(e.target.value))}
            required
            disabled={mode === 'edit'}
            helperText={mode === 'edit' ? 'Product Lot cannot be changed after creation.' : ''}
          >
            {displayLots.map(l => (
              <MenuItem key={l.id} value={l.id}>{l.lotName}</MenuItem>
            ))}
          </CustomTextField>

          <FormControl component="fieldset" className="border border-slate-200 rounded-lg p-4">
            <FormLabel component="legend" className="text-slate-800 font-semibold mb-2">Item Type (Is Generic?)</FormLabel>
            <RadioGroup
              value={isGenericSKU ? 'true' : 'false'}
              onChange={(e) => setIsGenericSKU(e.target.value === 'true')}
            >
              <FormControlLabel
                value="false"
                control={<Radio color="primary" />}
                label={
                  <Box>
                    <Typography className="font-medium">Unique Item (1 Piece)</Typography>
                    <Typography variant="caption" color="text.secondary">Single item, precise details, max stock 1.</Typography>
                  </Box>
                }
                disabled={mode === 'edit'}
                className="mb-2"
              />
              <FormControlLabel
                value="true"
                control={<Radio color="primary" />}
                label={
                  <Box>
                    <Typography className="font-medium">Generic Item (Bulk)</Typography>
                    <Typography variant="caption" color="text.secondary">Multiple items, general description, flexible stock.</Typography>
                  </Box>
                }
                disabled={mode === 'edit'}
              />
            </RadioGroup>
          </FormControl>
        </Stack>
      )}

      {step === 2 && (
        <Stack spacing={3}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', mb: 1, fontWeight: 500 }}>
              Product Image should be JPG, PNG
            </Typography>
            <Box
              onClick={() => fileInputRef.current?.click()}
              sx={{
                width: '100%',
                border: '2px dashed',
                borderColor: 'primary.main',
                borderRadius: '24px',
                p: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'grey.50',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
                '&:hover': {
                  bgcolor: 'action.hover',
                }
              }}
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" style={{ height: '160px', objectFit: 'contain', marginBottom: '8px', borderRadius: '8px' }} />
              ) : (
                <>
                  <CloudUploadIcon color="primary" sx={{ fontSize: 54, mb: 1.5 }} />
                  <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5 }}>
                    Max. file size 5MB
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'text.primary', fontWeight: 500, mb: 2 }}>
                    Drag & Drop your file or
                  </Typography>
                  <CustomButton variant="contained" color="primary" sx={{ borderRadius: '12px', px: 4 }}>
                    Browse File
                  </CustomButton>
                </>
              )}
              <input
                type="file"
                hidden
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageChange}
              />
            </Box>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <CustomTextField
              fullWidth
              label="Product Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder={isGenericSKU ? 'e.g. Random Vintage Tees' : 'e.g. Nirvana 1993 Tour Tee'}
              error={!!errors.name}
              helperText={errors.name}
            />
            <CustomTextField
              fullWidth
              label="Selling Price (THB)"
              type="number"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value === '' ? '' : Number(e.target.value))}
              required
              error={!!errors.sellingPrice}
              helperText={errors.sellingPrice}
            />
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <CustomTextField
              fullWidth
              label="SKU (Optional)"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              disabled={mode === 'edit'}
              helperText={mode === 'edit' ? 'SKU cannot be changed' : 'Leave blank to auto-generate'}
            />
            {mode === 'add' && (
              <CustomTextField
                fullWidth
                label="Initial Quantity"
                type="number"
                value={initialQuantity}
                onChange={(e) => setInitialQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                required
                InputProps={{ inputProps: { min: 1 } }}
                disabled={!isGenericSKU}
                helperText={!isGenericSKU ? 'Locked to 1 for Unique Items' : ''}
              />
            )}
          </Stack>

          <CustomTextField
            fullWidth
            label="Detail (Optional)"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            multiline
            rows={2}
          />

          {isGenericSKU ? (
            <Accordion variant="outlined" className="rounded-lg shadow-none border-slate-200">
              <AccordionSummary expandIcon={<ExpandMoreIcon />} className="bg-slate-50 rounded-t-lg">
                <Typography className="font-medium text-slate-700">Dimensions & Tags (Optional for Bulk)</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Stack spacing={3} sx={{ pt: 1 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <CustomTextField fullWidth label="Width (inches)" type="number" value={width} onChange={(e) => setWidth(e.target.value === '' ? '' : Number(e.target.value))} />
                    <CustomTextField fullWidth label="Length (inches)" type="number" value={length} onChange={(e) => setLength(e.target.value === '' ? '' : Number(e.target.value))} />
                  </Stack>
                  <CustomTextField fullWidth label="Neck Tag" value={neckTag} onChange={(e) => setNeckTag(e.target.value)} />
                </Stack>
              </AccordionDetails>
            </Accordion>
          ) : (
            <Box className="p-4 pt-5 border border-slate-200 rounded-lg bg-slate-50">
              <Typography variant="subtitle2" color="text.secondary" className="mb-4">Specific Measurements</Typography>
              <Stack spacing={3} sx={{ mt: 1 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <CustomTextField fullWidth label="Width (inches)" type="number" value={width} onChange={(e) => setWidth(e.target.value === '' ? '' : Number(e.target.value))} />
                  <CustomTextField fullWidth label="Length (inches)" type="number" value={length} onChange={(e) => setLength(e.target.value === '' ? '' : Number(e.target.value))} />
                </Stack>
                <CustomTextField fullWidth label="Neck Tag" value={neckTag} onChange={(e) => setNeckTag(e.target.value)} />
              </Stack>
            </Box>
          )}
        </Stack>
      )}
      <Snackbar
        open={!!errorMsg}
        autoHideDuration={3000}
        onClose={() => setErrorMsg('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setErrorMsg('')} severity="error" sx={{ width: '100%', borderRadius: 2, boxShadow: 3, fontWeight: 'bold' }}>
          {errorMsg}
        </Alert>
      </Snackbar>
    </CustomModal>
  );
};
