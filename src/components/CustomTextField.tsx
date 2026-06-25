import React from 'react';
import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

export type CustomTextFieldProps = TextFieldProps & { InputProps?: any };

export const CustomTextField: React.FC<CustomTextFieldProps> = ({ className = '', InputProps, ...props }) => {
 
  const defaultStyles = "rounded-lg shadow-sm bg-white";
  
  return (
    <TextField
      className={`${defaultStyles} ${className}`}
      InputProps={{
        ...InputProps,
        // เพิ่มคลาส rounded-lg ไปที่ InputProps โค้งรับกับตัวกรอบ
        className: `rounded-lg ${InputProps?.className || ''}`,
      }}
      {...(props as any)}
    />
  );
};
