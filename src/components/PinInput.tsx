import React, { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { Box, OutlinedInput } from '@mui/material';

export interface PinInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const PinInput: React.FC<PinInputProps> = ({ length = 6, value, onChange, disabled = false }) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value;
    if (val.length > 1) {
      return;
    }

    const numericVal = val.replace(/[^0-9]/g, '');
    const newVal = value.padEnd(length, ' ').split('');
    newVal[index] = numericVal ? numericVal : ' '; 

    const newStr = newVal.join('').trimEnd();
    onChange(newStr);

    if (numericVal && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      
      const newVal = value.padEnd(length, ' ').split('');
      
      if (newVal[index] === ' ' && index > 0) {
        newVal[index - 1] = ' ';
        onChange(newVal.join('').trimEnd());
        inputRefs.current[index - 1]?.focus();
      } else {
        newVal[index] = ' ';
        onChange(newVal.join('').trimEnd());
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').substring(0, length);
    if (pastedData) {
      onChange(pastedData);
      const focusIndex = Math.min(pastedData.length, length - 1);
      if (focusIndex < length) {
        inputRefs.current[focusIndex]?.focus();
      } else {
        inputRefs.current[length - 1]?.focus();
      }
    }
  };

  const digits = Array(length).fill('');
  for (let i = 0; i < length; i++) {
    digits[i] = value[i] || '';
  }

  return (
    <Box className="flex justify-between gap-1 sm:gap-2 w-full mx-auto my-4">
      {digits.map((digit, index) => (
        <OutlinedInput
          key={index}
          inputRef={(el) => { inputRefs.current[index] = el; }}
          type="password"
          inputProps={{
            inputMode: 'numeric',
            maxLength: 1,
            style: { textAlign: 'center', padding: 0 }
          }}
          disabled={disabled}
          value={digit}
          onChange={(e: any) => handleChange(e, index)}
          onKeyDown={(e: any) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          sx={{
            width: { xs: 40, sm: 48 },
            height: { xs: 48, sm: 56 },
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
            fontWeight: 'bold',
            bgcolor: 'white',
            borderRadius: 2,
            boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
            '& .MuiOutlinedInput-notchedOutline': {
              borderWidth: '2px',
              borderColor: '#cbd5e1', // slate-300
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#94a3b8', // slate-400
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: 'primary.main',
            }
          }}
        />
      ))}
    </Box>
  );
};
