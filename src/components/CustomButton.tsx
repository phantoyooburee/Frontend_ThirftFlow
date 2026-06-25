import React from 'react';
import { Button } from '@mui/material';
import type { ButtonProps } from '@mui/material';

export interface CustomButtonProps extends ButtonProps {}

export const CustomButton: React.FC<CustomButtonProps> = ({ className = '', ...props }) => {

  const defaultStyles = "rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 font-medium py-2 px-4";
  
  return (
    <Button
      className={`${defaultStyles} ${className}`}
      {...props}
    />
  );
};
