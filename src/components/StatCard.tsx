import React from 'react';
import type { ReactNode } from 'react';
import { Card, CardContent, Typography } from '@mui/material';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  /**
   * Tailwind text color class for the icon (e.g., 'text-primary', 'text-emerald-500')
   */
  iconColorClass?: string;
  /**
   * Tailwind background color class for the icon's circular wrapper (e.g., 'bg-primary/10', 'bg-emerald-500/10')
   */
  iconBgClass?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon, 
  iconColorClass = 'text-primary',
  iconBgClass = 'bg-primary/10',
  className = ''
}) => {
  return (
    <Card className={`rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200 ${className}`}>
      <CardContent className="p-6">
        <div className="flex justify-between items-center">
          <div>
            <Typography variant="body2" className="text-slate-500 font-medium mb-1">
              {title}
            </Typography>
            <Typography variant="h4" className="font-bold text-slate-800">
              {value}
            </Typography>
          </div>
          {/* วงกลมรองรับ Icon  */}
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${iconBgClass} ${iconColorClass}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
