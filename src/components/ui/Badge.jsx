import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium font-display tracking-tight',
  {
    variants: {
      variant: {
        default: 'bg-ink/5 text-ink',
        premium: 'bg-premium/10 text-premium ring-1 ring-inset ring-premium/20',
        warm: 'bg-accent-warm/10 text-accent-warm ring-1 ring-inset ring-accent-warm/20',
        subtle: 'bg-canvas text-ink-muted ring-1 ring-inset ring-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const Badge = forwardRef(function Badge({ className, variant, ...props }, ref) {
  return (
    <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
  );
});

export { Badge, badgeVariants };
export default Badge;
