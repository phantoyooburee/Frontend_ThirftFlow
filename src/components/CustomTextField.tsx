import React from 'react';
import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

export type CustomTextFieldProps = TextFieldProps & { InputProps?: any; InputLabelProps?: any; inputProps?: any };

export const CustomTextField: React.FC<CustomTextFieldProps> = ({ className = '', InputProps, InputLabelProps, inputProps, ...props }) => {
  const defaultStyles = "rounded-lg shadow-sm bg-white";
  
  const isDateType = props.type === 'date' || props.type === 'datetime-local' || props.type === 'time';
  const mergedLabelProps = {
    ...(isDateType ? { shrink: true } : {}),
    ...InputLabelProps,
  };

  return (
    <TextField
      className={`${defaultStyles} ${className}`}
      InputProps={{
        ...InputProps,
        className: `rounded-lg ${InputProps?.className || ''}`,
      }}
      InputLabelProps={mergedLabelProps}
      slotProps={{
        ...(props as any).slotProps,
        inputLabel: {
          ...mergedLabelProps,
          ...((props as any).slotProps?.inputLabel || {}),
        },
        label: {
          ...mergedLabelProps,
          ...((props as any).slotProps?.label || {}),
        },
      }}
      inputProps={inputProps}
      {...(props as any)}
    />
  );
};
