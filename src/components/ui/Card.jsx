import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

const Card = forwardRef(function Card(
  { className, hover = false, as = 'div', children, ...props },
  ref,
) {
  const Component = motion[as] ?? motion.div;
  const hoverProps = hover
    ? {
        whileHover: { y: -4 },
        transition: { type: 'spring', stiffness: 300, damping: 25 },
      }
    : {};

  return (
    <Component
      ref={ref}
      {...hoverProps}
      className={cn(
        'bg-surface border border-border rounded-2xl shadow-soft p-6',
        hover && 'transition-shadow hover:shadow-lift cursor-pointer',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
});

export function CardHeader({ className, ...props }) {
  return <div className={cn('mb-4 flex flex-col gap-1', className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      className={cn('font-display text-xl font-semibold tracking-tight text-ink', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm text-ink-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn('text-ink', className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return <div className={cn('mt-6 flex items-center gap-3', className)} {...props} />;
}

export { Card };
export default Card;
