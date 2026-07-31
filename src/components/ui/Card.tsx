import React from 'react';
import { cn } from '../../utils/cn';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<"div"> {
  glass?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glass, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn(
          'rounded-3xl p-6 bg-surface shadow-xl border border-white/5',
          glass && 'bg-surface/60 backdrop-blur-xl',
          className
        )}
        {...props}
      >
        {children as React.ReactNode}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';
