import { forwardRef } from 'react';
import { cn } from '@/lib/cn';

const Input = forwardRef(function Input(
  { className, type = 'text', error = false, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={error || undefined}
      className={cn(
        'block w-full rounded-2xl bg-surface border px-4 h-11 text-base text-ink placeholder:text-ink-muted shadow-soft transition-colors duration-200 ease-out',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-canvas',
        error
          ? 'border-accent-warm focus:border-accent-warm focus:ring-accent-warm'
          : 'border-border focus:border-accent focus:ring-accent',
        className,
      )}
      {...props}
    />
  );
});

export { Input };
export default Input;
