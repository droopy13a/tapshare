import React from 'react';
import { cn } from '../../utils/cn';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number; // 0 to 100
  className?: string;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, className, color = 'bg-primary' }) => {
  const clamped = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={cn("h-3 w-full bg-surface/50 rounded-full overflow-hidden border border-white/5", className)}>
      <motion.div
        className={cn("h-full rounded-full shadow-[0_0_10px_rgba(187,134,252,0.5)]", color)}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ ease: "linear", duration: 0.2 }}
      />
    </div>
  );
};
