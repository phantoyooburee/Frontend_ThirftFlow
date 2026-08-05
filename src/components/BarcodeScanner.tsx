import React, { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Box, Typography, CircularProgress } from '@mui/material';

interface BarcodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScanSuccess, onScanError }) => {
  // Generate unique ID to prevent DOM reuse conflicts
  const [scannerId] = useState(`scanner-${Math.random().toString(36).substring(2, 9)}`);
  const [isStarting, setIsStarting] = useState(true);

  const onScanSuccessRef = React.useRef(onScanSuccess);
  const onScanErrorRef = React.useRef(onScanError);

  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
    onScanErrorRef.current = onScanError;
  }, [onScanSuccess, onScanError]);

  useEffect(() => {
    let html5QrCode: Html5Qrcode;
    let isComponentMounted = true;

    const initTimer = setTimeout(async () => {
      if (!isComponentMounted) return;

      try {
        html5QrCode = new Html5Qrcode(scannerId);

        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (viewfinderWidth: number) => {
              const width = Math.min(280, viewfinderWidth * 0.8);
              return { width: width, height: 150 };
            },
          },
          (decodedText) => {
            // Stop scanning to prevent multiple scans
            if (html5QrCode.isScanning) {
              html5QrCode.pause(true);
            }
            onScanSuccessRef.current(decodedText);
          },
          (errorMessage) => {
            if (onScanErrorRef.current) onScanErrorRef.current(errorMessage);
          }
        );
        if (isComponentMounted) setIsStarting(false);
      } catch (err) {
        console.error("Failed to start scanner", err);
        if (isComponentMounted) setIsStarting(false);
      }
    }, 200);

    // Cleanup
    return () => {
      isComponentMounted = false;
      clearTimeout(initTimer);
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
          html5QrCode.clear();
        }).catch(err => console.error("Failed to stop scanner", err));
      }
    };
  }, [scannerId]);

  return (
    <Box className="w-full relative min-h-[250px] flex items-center justify-center bg-slate-900 rounded-xl overflow-hidden">
      {isStarting && <CircularProgress className="absolute z-10" sx={{ color: 'white' }} />}
      <div id={scannerId} className="w-full h-full" />
      {!isStarting && (
        <Typography variant="caption" className="absolute bottom-4 text-white/80 z-20 block text-center w-full bg-black/30 py-1">
          Point your camera at a barcode to scan
        </Typography>
      )}
    </Box>
  );
};
