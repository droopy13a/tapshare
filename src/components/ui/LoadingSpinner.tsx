import React from 'react';
import { cn } from '../../utils/cn';

export const LoadingSpinner: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("relative flex justify-center items-center", className)}>
      <div className="absolute animate-ping w-16 h-16 rounded-full bg-primary/20"></div>
      <div className="absolute animate-pulse w-12 h-12 rounded-full bg-primary/40"></div>
      <div className="w-8 h-8 rounded-full bg-primary shadow-[0_0_15px_rgba(187,134,252,0.8)]"></div>
    </div>
  );
};
