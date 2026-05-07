import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

export function Logo({ className, to = '/', showWordmark = true }) {
  const content = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-white shadow-soft">
        <span aria-hidden="true" className="font-display text-sm font-bold leading-none">P</span>
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-accent-warm ring-2 ring-canvas"
        />
      </span>
      {showWordmark && (
        <span className="font-display text-lg font-semibold tracking-tight text-ink">
          PTB <span className="text-ink-muted font-medium">Visual</span>
        </span>
      )}
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} aria-label="PTB Visual Learning Platform — Home" className="inline-flex">
      {content}
    </Link>
  );
}

export default Logo;
