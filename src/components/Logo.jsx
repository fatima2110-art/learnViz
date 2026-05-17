// VisioLab brand mark.
//
// REQUIRED ASSETS (the user is dropping these into /public):
//   /visiolab-logo.png        — full image (atom + wordmark) — REQUIRED
//   /visiolab-icon.png        — atom-only square (1024×1024 ideal) — TODO
//   /visiolab-icon-192.png    — 192×192 PWA icon — TODO
//   /visiolab-icon-512.png    — 512×512 PWA icon — TODO
//   /favicon.ico              — classic favicon — TODO
//   /apple-touch-icon.png     — 180×180 for iOS — TODO
//
// Until the dedicated icon files are added, variant="icon" falls back to
// /visiolab-logo.png and just object-fits inside a square frame.
//
// TODO(inverted-variant): the provided logo has a deep purple atom and
// dark wordmark; it reads well on the app's light/cream backgrounds. If
// any future surface uses a >50% black background, add a white/inverted
// variant here (e.g. variant="full-inverted").

import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';

const HEIGHT_CLASS = {
  sm: 'h-7',   // 28px — compact navbars
  md: 'h-10',  // 40px — main navbar (default)
  lg: 'h-14',  // 56px — auth / landing hero
  xl: 'h-20',  // 80px — marketing / about hero
};

const TEXT_SIZE_CLASS = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
  xl: 'text-4xl',
};

const FULL_LOGO_SRC = '/visiolab-logo.png';
// Until /visiolab-icon.png ships, the icon variant uses the full logo
// asset and crops it to a square via object-fit/aspect-square. Swap once
// the dedicated icon file lands in /public.
const ICON_SRC = '/visiolab-logo.png';

function FullMark({ size, className }) {
  return (
    <span className={cn('inline-flex items-center', className)}>
      <img
        src={FULL_LOGO_SRC}
        alt="VisioLab"
        className={cn(HEIGHT_CLASS[size] ?? HEIGHT_CLASS.md, 'w-auto object-contain')}
        draggable={false}
      />
    </span>
  );
}

function IconMark({ size, className }) {
  return (
    <img
      src={ICON_SRC}
      alt="VisioLab"
      className={cn(
        HEIGHT_CLASS[size] ?? HEIGHT_CLASS.md,
        'aspect-square w-auto object-contain rounded-[20%]',
        className,
      )}
      draggable={false}
    />
  );
}

function Wordmark({ size, className }) {
  return (
    <span
      className={cn(
        'font-sora font-black tracking-[-0.03em] text-brand-900',
        TEXT_SIZE_CLASS[size] ?? TEXT_SIZE_CLASS.md,
        className,
      )}
    >
      Visio<span className="text-brand-400 font-medium">Lab</span>
    </span>
  );
}

export function Logo({
  variant = 'full',
  size = 'md',
  className = '',
  asLink = true,
  // Legacy prop kept for back-compat with existing call sites. Passing
  // `to={null}` continues to render the mark unlinked.
  to = '/',
}) {
  let content;
  if (variant === 'icon') {
    content = <IconMark size={size} className={className} />;
  } else if (variant === 'wordmark') {
    content = <Wordmark size={size} className={className} />;
  } else {
    content = <FullMark size={size} className={className} />;
  }

  const shouldLink = asLink && to !== null && to !== undefined;
  if (!shouldLink) return content;

  return (
    <Link
      to={to}
      aria-label="VisioLab — Home"
      className="inline-flex items-center"
    >
      {content}
    </Link>
  );
}

export default Logo;
