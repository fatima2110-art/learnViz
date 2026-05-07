import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

const sizeMap = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-[3px]',
};

export function Spinner({ size = 'md', className, label = 'Loading' }) {
  return (
    <motion.span
      role="status"
      aria-label={label}
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
      className={cn(
        'inline-block rounded-full border-ink/15 border-t-accent',
        sizeMap[size],
        className,
      )}
    />
  );
}

export default Spinner;
