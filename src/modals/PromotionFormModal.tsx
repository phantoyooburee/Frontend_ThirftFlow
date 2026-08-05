import { useState, useEffect } from 'react';
import {
  MenuItem, Box, Typography, Switch, Stack
} from '@mui/material';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { CustomModal, CustomTextField, CustomButton } from '../components';
import type { CategoryResponse, ProductLotResponse } from '../types/inventory';
import type { PromotionRequestDto, PromotionResponseDto } from '../types/promotions';

export interface PromotionFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PromotionRequestDto) => void;
  mode: 'add' | 'edit';
  initialData?: PromotionResponseDto | null;
  categories: CategoryResponse[];
  productLots: ProductLotResponse[];
}

// Helper: ป้องกันเวลาตกม้าตายเรื่อง Timezone (เติม Z หาก C# ไม่ได้ส่งมาเพื่อให้ JS ตีความแบบ UTC เสมอ)
const parseUTC = (dateStr?: string): Date => {
  if (!dateStr) return new Date(0);
  let isoStr = dateStr;
  if (!isoStr.endsWith('Z') && !isoStr.includes('+') && !isoStr.match(/-\d\d:\d\d$/)) {
    isoStr += 'Z';
  }
  return new Date(isoStr);
};

export const PromotionFormModal: React.FC<PromotionFormModalProps> = ({
  open, onClose, onSubmit, mode, initialData, categories, productLots
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [promotionType, setPromotionType] = useState<'PERCENT' | 'BUNDLE'>('PERCENT');
  const [discountValue, setDiscountValue] = useState<number | ''>('');
  const [conditionQuantity, setConditionQuantity] = useState<number | ''>('');
  const [bundlePrice, setBundlePrice] = useState<number | ''>('');

  // Applicability: category & lot (สามารถเลือกพร้อมกันได้, เลือกอันเดียวได้, หรือไม่เลือกเลย = Global)
  const [applicableCategoryId, setApplicableCategoryId] = useState<number | ''>('');
  const [applicableProductLotId, setApplicableProductLotId] = useState<number | ''>('');

  // Dates
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Helper to format ISO to datetime-local (YYYY-MM-DDTHH:mm) ในเวลาไทย
  const formatForInput = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = parseUTC(isoString);
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialData) {
        setName(initialData.name || '');
        setDescription(initialData.description || '');
        setPromotionType(initialData.promotionType === 'BUNDLE' ? 'BUNDLE' : 'PERCENT');
        setDiscountValue(initialData.discountValue ?? '');
        setConditionQuantity(initialData.conditionQuantity ?? '');
        setBundlePrice(initialData.bundlePrice ?? '');

        setApplicableCategoryId(initialData.applicableCategoryId || '');
        setApplicableProductLotId(initialData.applicableProductLotId || '');

        setStartDate(formatForInput(initialData.startDate));
        setEndDate(formatForInput(initialData.endDate));
        setIsActive(initialData.isActive ?? true);
      } else {
        // Add mode default
        setName('');
        setDescription('');
        setPromotionType('PERCENT');
        setDiscountValue(10);
        setConditionQuantity(2);
        setBundlePrice(500);
        setApplicableCategoryId('');
        setApplicableProductLotId('');

        // Default start: now, end: +7 days
        const now = new Date();
        const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        setStartDate(formatForInput(now.toISOString()));
        setEndDate(formatForInput(nextWeek.toISOString()));
        setIsActive(true);
      }
      setErrors({});
    }
  }, [open, mode, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Promotion Name is required';
    if (!startDate) newErrors.startDate = 'Start Date is required';
    if (!endDate) newErrors.endDate = 'End Date is required';

    if (startDate && endDate) {
      const startObj = new Date(startDate);
      const endObj = new Date(endDate);
      const now = new Date();

      if (startObj >= endObj) {
        newErrors.endDate = 'End date must be strictly after the start date.';
      }

      // 1. Create Mode checks
      if (mode === 'add') {
        if (endObj <= now) {
          newErrors.endDate = 'Cannot create a promotion that has already expired.';
        }
        if (startObj.toDateString() !== now.toDateString() && startObj < now) {
          newErrors.startDate = 'The start date cannot be set in the past.';
        }
      }
      // 2. Update Mode (Reuse Expired) checks
      else if (mode === 'edit' && initialData) {
        const origExpired = parseUTC(initialData.endDate) < now;
        if (origExpired && startObj.toDateString() !== now.toDateString() && startObj < now) {
          newErrors.startDate = 'You cannot change the start date to a past date.';
        }
      }

      // 3. Prevent activating expired promotion
      if (isActive && endObj <= now) {
        newErrors.endDate = 'Cannot activate an expired promotion. Please extend the End Date first.';
      }
    }

    if (promotionType === 'PERCENT') {
      if (discountValue === '' || Number(discountValue) <= 0 || Number(discountValue) > 100) {
        newErrors.discountValue = 'Percentage must be between 1 and 100';
      }
    } else if (promotionType === 'BUNDLE') {
      if (conditionQuantity === '' || Number(conditionQuantity) < 2) {
        newErrors.conditionQuantity = 'Quantity must be at least 2';
      }
      if (bundlePrice === '' || Number(bundlePrice) <= 0) {
        newErrors.bundlePrice = 'Bundle price must be greater than 0';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: PromotionRequestDto = {
      name: name.trim(),
      description: description.trim(),
      promotionType,
      discountValue: promotionType === 'PERCENT' ? Number(discountValue) : 0,
      conditionQuantity: promotionType === 'BUNDLE' ? Number(conditionQuantity) : null,
      bundlePrice: promotionType === 'BUNDLE' ? Number(bundlePrice) : null,
      applicableCategoryId: applicableCategoryId !== '' ? Number(applicableCategoryId) : null,
      applicableProductLotId: applicableProductLotId !== '' ? Number(applicableProductLotId) : null,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      isActive
    };

    onSubmit(payload);
  };

  const activeCategories = categories.filter(c => c.isActive);
  const activeLots = productLots.filter(l => l.isActive);

  // คำนวณ min สำหรับปฏิทินใน UI (ล็อคไม่ให้เลือกอดีตตอนสร้างใหม่ หรือเมื่อรีไซเคิลโปรเก่าที่หมดอายุแล้ว)
  const isOriginalExpired = mode === 'edit' && initialData && parseUTC(initialData.endDate) < new Date();
  const nowFormatted = formatForInput(new Date().toISOString());
  const minStartInput = (mode === 'add' || isOriginalExpired) ? nowFormatted : undefined;
  const minEndInput = startDate || minStartInput;

  return (
    <CustomModal
      open={open}
      onClose={onClose}
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <LocalOfferIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              {mode === 'add' ? 'Create New Promotion' : 'Edit Promotion Deal'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Configure discount rules, target items, and active duration.
            </Typography>
          </Box>
        </Box>
      }
      maxWidth="md"
      onSubmit={handleSubmit}
      actions={
        <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
          <CustomButton variant="outlined" color="error" onClick={onClose} className="font-semibold px-6">
            Cancel
          </CustomButton>
          <CustomButton variant="contained" color="primary" type="submit" className="px-8 font-bold">
            {mode === 'add' ? 'Create Deal' : 'Save Changes'}
          </CustomButton>
        </Stack>
      }
    >
      {/* Row 1: Promotion Type & Campaign Name */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <CustomTextField
          select
          fullWidth
          label="Promotion Type *"
          value={promotionType}
          onChange={(e) => setPromotionType(e.target.value as 'PERCENT' | 'BUNDLE')}
        >
          <MenuItem value="PERCENT">Percentage Discount (%)</MenuItem>
          <MenuItem value="BUNDLE">Bundle Deal / Buy Pair</MenuItem>
        </CustomTextField>

        <CustomTextField
          fullWidth
          label="Campaign Name *"
          placeholder="e.g., Summer Weekend Sale"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          error={!!errors.name}
          helperText={errors.name}
        />
      </Stack>

      {/* Row 2: Description */}
      <CustomTextField
        fullWidth
        label="Description (Optional)"
        placeholder="e.g., Applicable for short sleeve shirts"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {/* Row 3: Rules based on promotionType */}
      {promotionType === 'PERCENT' ? (
        <CustomTextField
          fullWidth
          type="number"
          label="Discount Percentage (%) *"
          placeholder="e.g., 10"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value ? Number(e.target.value) : '')}
          required
          inputProps={{ min: 1, max: 100 }}
          error={!!errors.discountValue}
          helperText={errors.discountValue || 'Enter percentage between 1% and 100%'}
        />
      ) : (
        <Stack spacing={2}>
          <Box className="p-3 bg-indigo-50/80 border border-indigo-200/80 rounded-xl text-indigo-950 shadow-sm">
            <Typography variant="caption" className="font-medium leading-relaxed block">
              <strong>หมายเหตุ:</strong> โปรโมชั่นแบบจับคู่ (Bundle) จะมีผลเฉพาะกับสินค้าหมวดหมู่ย่อยประเภท <strong>Generic SKU (ตัดสต็อกรวม/เหมา)</strong> เช่น หางผ้า เท่านั้น จะไม่มีผลกับสินค้าชิ้นเดียว (Unique SKU)
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <CustomTextField
              fullWidth
              type="number"
              label="Condition Quantity (Pieces) *"
              placeholder="e.g., 3"
              value={conditionQuantity}
              onChange={(e) => setConditionQuantity(e.target.value ? Number(e.target.value) : '')}
              required
              inputProps={{ min: 2 }}
              error={!!errors.conditionQuantity}
              helperText={errors.conditionQuantity || 'Minimum items required to get deal'}
            />
            <CustomTextField
              fullWidth
              type="number"
              label="Bundle Special Price (฿) *"
              placeholder="e.g., 500"
              value={bundlePrice}
              onChange={(e) => setBundlePrice(e.target.value ? Number(e.target.value) : '')}
              required
              inputProps={{ min: 1 }}
              error={!!errors.bundlePrice}
              helperText={errors.bundlePrice || 'Total price for this quantity'}
            />
          </Stack>
        </Stack>
      )}

      {/* Row 4: Target Applicability (Category & Lot Dropdowns) */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <CustomTextField
          select
          fullWidth
          label="Applicable Category (Optional)"
          value={applicableCategoryId}
          onChange={(e) => setApplicableCategoryId(e.target.value === '' ? '' : Number(e.target.value))}
          helperText="Leave as 'All Categories' for store-wide discount"
        >
          <MenuItem value="">-- All Categories (Global) --</MenuItem>
          {activeCategories.map(c => (
            <MenuItem key={c.id} value={c.id}>{c.name} ({c.prefix})</MenuItem>
          ))}
        </CustomTextField>

        <CustomTextField
          select
          fullWidth
          label="Applicable Product Lot (Optional)"
          value={applicableProductLotId}
          onChange={(e) => setApplicableProductLotId(e.target.value === '' ? '' : Number(e.target.value))}
          helperText="Leave as 'All Lots' for store-wide discount"
        >
          <MenuItem value="">-- All Product Lots (Global) --</MenuItem>
          {activeLots.map(l => (
            <MenuItem key={l.id} value={l.id}>{l.lotName} (Cost: ฿{l.costPerUnit})</MenuItem>
          ))}
        </CustomTextField>
      </Stack>

      {/* Row 5: Dates */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <CustomTextField
          fullWidth
          type="datetime-local"
          label="Start Date & Time *"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: minStartInput }}
          error={!!errors.startDate}
          helperText={errors.startDate}
        />
        <CustomTextField
          fullWidth
          type="datetime-local"
          label="End Date & Time *"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: minEndInput }}
          error={!!errors.endDate}
          helperText={errors.endDate}
        />
      </Stack>

      {/* Row 6: Active Status Switch */}
      <Box className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg">
        <Box>
          <Typography className="font-bold text-slate-800">Active Status</Typography>
          <Typography variant="caption" color="text.secondary">
            Enable immediately so POS can apply this promotion
          </Typography>
        </Box>
        <Switch
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          color="success"
        />
      </Box>
    </CustomModal>
  );
};
