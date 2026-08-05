import React, { useRef } from 'react';
import Barcode from 'react-barcode';
import { useReactToPrint } from 'react-to-print';
import { Typography, Box, Stack } from '@mui/material';
import { CustomModal, CustomButton } from '../components';
import PrintIcon from '@mui/icons-material/Print';

export interface BarcodePrintModalProps {
  open: boolean;
  onClose: () => void;
  sku: string;
  productName: string;
  width?: number | null;
  length?: number | null;
  neckTag?: string | null;
}

export const BarcodePrintModal: React.FC<BarcodePrintModalProps> = ({ open, onClose, sku, productName, width, length, neckTag }) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Barcode-${sku}`,
    pageStyle: `
      @page {
        size: 50mm 30mm;
        margin: 0mm;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
          background: white !important;
        }
        #printable-barcode-box {
          width: 50mm !important;
          height: 30mm !important;
          margin: 0 !important;
          padding: 2mm !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          background: white !important;
          color: black !important;
          box-shadow: none !important;
          border: none !important;
          overflow: visible !important;
        }
        #printable-barcode-box svg {
          max-width: 45mm !important;
          height: auto !important;
          display: block !important;
          margin: 0 auto !important;
        }
      }
    `,
  });

  const actions = (
    <Stack direction="row" spacing={3} sx={{ width: '100%', justifyContent: 'space-between' }}>
      <CustomButton variant="outlined" color="error" onClick={onClose}>
        Close
      </CustomButton>
      <CustomButton variant="contained" color="primary" onClick={() => handlePrint()} startIcon={<PrintIcon />}>
        Print Tag
      </CustomButton>
    </Stack>
  );

  return (
    <CustomModal open={open} onClose={onClose} title="Print Barcode Tag" actions={actions} maxWidth="sm">
      <Box className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-lg border border-slate-200">
        <Typography variant="body2" color="text.secondary" className="mb-4 text-center">
          Preview of the thermal print tag (5x3 cm format)
        </Typography>

        {/* Printable Area */}
        <Box
          className="bg-white shadow-sm border border-slate-300"
          sx={{
            width: '50mm',
            height: '30mm',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'hidden'
          }}
        >
          <Box
            ref={componentRef}
            id="printable-barcode-box"
            sx={{
              width: '50mm',
              height: '30mm',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5mm',
              boxSizing: 'border-box',
              bgcolor: 'white',
              color: 'black'
            }}
          >
            <Typography sx={{ fontSize: '10px', fontWeight: 'bold', mb: 0.5, textAlign: 'center', lineHeight: 1.1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%', color: 'black' }}>
              {productName}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
              <Barcode
                value={sku}
                width={1.2}
                height={24}
                fontSize={10}
                margin={0}
                displayValue={true}
                background="#ffffff"
                lineColor="#000000"
              />

              {/* Additional details */}
              {(width || length || neckTag) && (
                <Typography sx={{ fontSize: '9px', fontWeight: 'bold', mt: 0.5, textAlign: 'center', color: 'black', lineHeight: 1 }}>
                  {[
                    width ? `Width:${width}` : null,
                    length ? `Length:${length}` : null,
                    neckTag ? `Tag:${neckTag}` : null
                  ].filter(Boolean).join(' ')}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </CustomModal>
  );
};
