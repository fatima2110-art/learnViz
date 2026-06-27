import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-display font-medium tracking-tight rounded-2xl transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-white shadow-soft hover:bg-accent/90',
        secondary:
          'bg-surface text-ink border border-border shadow-soft hover:bg-canvas',
        ghost:
          'bg-transparent text-ink hover:bg-ink/5',
        warm:
          'bg-accent-warm text-white shadow-soft hover:bg-accent-warm/90',
        glass:
          'bg-white/[0.04] text-white border border-white/15 backdrop-blur-md hover:bg-white/[0.08] hover:border-white/25',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-11 px-6 text-base',
        lg: 'h-14 px-8 text-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

const Button = forwardRef(function Button(
  { className, variant, size, type = 'button', children, ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </motion.button>
  );
});

export { Button, buttonVariants };
export default Button;
