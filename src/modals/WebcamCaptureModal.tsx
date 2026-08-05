import React, { useRef, useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Box, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import ReplayIcon from '@mui/icons-material/Replay';
import CheckIcon from '@mui/icons-material/Check';
import { CustomButton } from '../components/CustomButton';

interface WebcamCaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

export const WebcamCaptureModal: React.FC<WebcamCaptureModalProps> = ({ open, onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (open) {
      setCapturedImage(null);
      setCapturedBlob(null);
      setError('');
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [open]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error('Error accessing webcam:', err);
      setError('ไม่สามารถเข้าถึงกล้อง Webcam ได้ กรุณาตรวจสอบการอนุญาตใช้งานกล้อง (Camera Permission)');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleSnap = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            setCapturedBlob(blob);
            setCapturedImage(URL.createObjectURL(blob));
            stopCamera();
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setCapturedBlob(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedBlob) {
      const file = new File([capturedBlob], `webcam-slip-${Date.now()}.jpg`, { type: 'image/jpeg' });
      onCapture(file);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth classes={{ paper: 'rounded-[24px] overflow-hidden' }}>
      <DialogTitle sx={{ p: { xs: 2, sm: 2.5 }, pb: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <CameraAltIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: 16, sm: 18 } }}>
              Capture Slip Image
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
              Take a photo using your webcam
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
        {error ? (
          <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'error.50', borderRadius: 3, width: '100%' }}>
            <Typography color="error" sx={{ fontWeight: 'bold' }}>{error}</Typography>
          </Box>
        ) : capturedImage ? (
          <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <img src={capturedImage} alt="Captured Slip" style={{ width: '100%', maxHeight: '350px', objectFit: 'contain', borderRadius: '12px', border: '2px solid #e2e8f0' }} />
          </Box>
        ) : (
          <Box sx={{ width: '100%', position: 'relative', bgcolor: 'black', borderRadius: 3, overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', maxHeight: '350px', objectFit: 'contain' }} />
          </Box>
        )}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0, justifyContent: 'center', gap: 2 }}>
        {!capturedImage ? (
          <CustomButton variant="contained" color="primary" onClick={handleSnap} disabled={!!error} startIcon={<CameraAltIcon />} sx={{ px: 4, py: 1.5 }}>
            ถ่ายรูป (Take Photo)
          </CustomButton>
        ) : (
          <>
            <CustomButton variant="outlined" color="inherit" onClick={handleRetake} startIcon={<ReplayIcon />}>
              ถ่ายใหม่ (Retake)
            </CustomButton>
            <CustomButton variant="contained" color="primary" onClick={handleConfirm} startIcon={<CheckIcon />} sx={{ px: 4 }}>
              ใช้รูปนี้ (Confirm)
            </CustomButton>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default WebcamCaptureModal;
