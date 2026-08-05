import React, { useRef, useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  CircularProgress,
  Divider,
  Paper,
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import StoreIcon from '@mui/icons-material/Store';
import { useReactToPrint } from 'react-to-print';
import { CustomButton } from '../components';
import { inventoryService } from '../services/inventoryService';
import { storeService } from '../services/storeService';
import type { ProductResponse, ProductLotResponse } from '../types/inventory';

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

interface InventoryExecutiveReportModalProps {
  open: boolean;
  onClose: () => void;
  searchFilter?: string;
}

export const InventoryExecutiveReportModal: React.FC<InventoryExecutiveReportModalProps> = ({
  open,
  onClose,
  searchFilter = '',
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [productLots, setProductLots] = useState<ProductLotResponse[]>([]);
  const [storeProfile, setStoreProfile] = useState<any>(null);

  useEffect(() => {
    if (open) {
      storeService
        .getStoreProfile()
        .then((res) => {
          if (res?.data) setStoreProfile(res.data);
        })
        .catch(() => { });

      const fetchInventoryData = async () => {
        setLoading(true);
        try {
          const [res, lotsRes] = await Promise.all([
            inventoryService.getProducts(1, 1000, searchFilter || undefined),
            inventoryService.getProductLots()
          ]);
          if (res.data?.items) {
            setProducts(res.data.items);
          } else {
            setProducts([]);
          }
          if (lotsRes?.data) {
            setProductLots(lotsRes.data);
          }
        } catch (err) {
          console.error('Failed to load inventory report:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchInventoryData();
    }
  }, [open, searchFilter]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `ThriftFlow_Inventory_Report_${new Date().toISOString().slice(0, 10)}`,
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 10mm;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          background: white;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        #printable-inventory-report {
          width: 100% !important;
          box-shadow: none !important;
          border: none !important;
          background: white !important;
        }
        #printable-inventory-report table {
          width: 100% !important;
          max-width: 100% !important;
        }
      }
    `,
  });

  // KPI calculations
  const totalSkus = products.length;
  const totalUnits = products.reduce((acc, p) => acc + (p.quantityInStock || 0), 0);
  const totalCostValue = products.reduce((acc, p) => acc + getProductCost(p, productLots) * (p.quantityInStock || 0), 0);
  const totalSellingValue = products.reduce((acc, p) => acc + (p.sellingPrice || 0) * (p.quantityInStock || 0), 0);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth classes={{ paper: 'rounded-[24px] overflow-hidden' }}>
      <DialogTitle sx={{ p: { xs: 2, sm: 3 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <Inventory2Icon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              Inventory & Stock Valuation Report
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Summary Report on Inventory and Cost Value
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 4, bgcolor: '#f8fafc', minHeight: 450 }}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12 }}>
            <CircularProgress size={48} thickness={4} />
            <Typography sx={{ mt: 2, fontWeight: 700, color: '#64748b' }}>
              Generating Stock Valuation Report...
            </Typography>
          </Box>
        ) : (
          <Paper
            id="printable-inventory-report"
            ref={printRef}
            elevation={0}
            sx={{
              p: { xs: 3, sm: 4 },
              bgcolor: 'white',
              borderRadius: 3,
              border: '1px solid #e2e8f0',
              color: '#0f172a',
              boxSizing: 'border-box',
              width: 'fit-content',
              minWidth: '100%',
              mx: 'auto',
            }}
          >
            {/* Header Section */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pb: 3, borderBottom: '2px solid #0f172a' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                {storeProfile?.imageUrl ? (
                  <img
                    src={storeProfile.imageUrl}
                    alt="Logo"
                    style={{ maxHeight: 68, maxWidth: 160, objectFit: 'contain' }}
                  />
                ) : (
                  <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f1f5f9' }}>
                    <StoreIcon sx={{ fontSize: 40, color: '#475569' }} />
                  </Box>
                )}
                <Box>
                  <Typography sx={{ fontSize: 22, fontWeight: 900, letterSpacing: 0.5, color: '#0f172a', textTransform: 'uppercase' }}>
                    {storeProfile?.storeName || 'THRIFT FLOW VINTAGE STORE'}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#475569', mt: 0.5 }}>
                    {storeProfile?.address || 'Thailand | Thrift & Vintage Clothing Store'}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#475569', fontFamily: 'monospace' }}>
                    {storeProfile?.phone ? `Tel: ${storeProfile.phone}` : ''}
                    {storeProfile?.taxId ? `  |  Tax ID: ${storeProfile.taxId}` : ''}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#0f172a', textTransform: 'uppercase' }}>
                  STOCK SUMMARY REPORT
                </Typography>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#64748b', mt: 0.5 }}>
                  Date Printed: {new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </Typography>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#10b981' }}>
                  Filter: {searchFilter ? `"${searchFilter}"` : 'All Active Inventory'}
                </Typography>
              </Box>
            </Box>

            {/* KPI Summary Grid (2x2 on print/mobile, 4-col on desktop) */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(4, 1fr)',
                },
                gap: 2,
                my: 3,
                '@media print': {
                  gridTemplateColumns: 'repeat(2, 1fr) !important',
                },
              }}
            >
              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Total SKUs
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  {totalSkus.toLocaleString()} SKUs
                </Typography>
              </Box>

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Total Units in Stock
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  {totalUnits.toLocaleString()} Units
                </Typography>
              </Box>

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Total Cost Valuation
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  ฿{totalCostValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </Box>

              <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Potential Selling Value
                </Typography>
                <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
                  ฿{totalSellingValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </Box>
            </Box>

            {/* Inventory Table */}
            <Table sx={{ width: '100%', borderCollapse: 'collapse', mt: 2 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: '#0f172a' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>#</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>SKU / BARCODE</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>PRODUCT NAME</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>CATEGORY</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>QTY</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>COST (฿)</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>PRICE (฿)</TableCell>
                  <TableCell align="right" sx={{ color: 'white', fontWeight: 800, fontSize: 12, py: 1.5 }}>TOTAL COST (฿)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((p, idx) => {
                  const unitCost = getProductCost(p, productLots);
                  const lineCost = unitCost * (p.quantityInStock || 0);
                  return (
                    <TableRow key={p.id} sx={{ '&:nth-of-type(even)': { bgcolor: '#f8fafc' } }}>
                      <TableCell sx={{ fontSize: 12, py: 1.2 }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontSize: 12, fontWeight: 700, py: 1.2 }}>{p.sku}</TableCell>
                      <TableCell sx={{ fontSize: 12, fontWeight: 600, py: 1.2 }}>{p.name}</TableCell>
                      <TableCell sx={{ fontSize: 12, py: 1.2 }}>{p.categoryName || '-'}</TableCell>
                      <TableCell align="right" sx={{ fontSize: 12, fontWeight: 800, py: 1.2, color: (p.quantityInStock || 0) <= 0 ? '#dc2626' : '#0f172a' }}>
                        {(p.quantityInStock || 0).toLocaleString()}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: 12, py: 1.2 }}>
                        {unitCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: 12, py: 1.2 }}>
                        {(p.sellingPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: 12, fontWeight: 800, py: 1.2 }}>
                        {lineCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {products.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6, color: '#64748b' }}>
                      No stock records found for report generation.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* Signature Block */}
            <Box sx={{ mt: 6, pt: 4, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, textAlign: 'center' }}>
              <Box />
              <Box />
              <Box>
                <Divider sx={{ mb: 1, borderColor: '#475569', mx: 'auto', width: '75%' }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                  Executive / Store Owner
                </Typography>
                <Typography sx={{ fontSize: 11, color: '#64748b' }}>Approved By</Typography>
              </Box>
            </Box>
          </Paper>
        )}
      </DialogContent>

      <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: '#f8fafc', borderTop: '1px solid #e2e8f0', justifyContent: 'space-between', alignItems: 'stretch', flexWrap: 'wrap', gap: 2 }}>
        <CustomButton variant="outlined" color="error" onClick={onClose} sx={{ fontWeight: 700, borderRadius: 2, minHeight: 42, flex: { xs: 1, sm: 'none' } }}>
          Close Preview
        </CustomButton>
        <CustomButton
          variant="contained"
          color="primary"
          onClick={() => handlePrint()}
          startIcon={<PrintIcon />}
          disabled={loading}
          sx={{ px: 3, fontWeight: 700, borderRadius: 2, minHeight: 42, flex: { xs: 1, sm: 'none' } }}
        >
          Print / Save PDF Report
        </CustomButton>
      </DialogActions>
    </Dialog>
  );
};
