// LearnVis brand mark.
//
// REQUIRED ASSETS (the user is dropping these into /public):
//   /learnvis-logo.png        — full image (atom + wordmark) — REQUIRED
//   /learnvis-icon.png        — atom-only square (1024×1024 ideal) — TODO
//   /learnvis-icon-192.png    — 192×192 PWA icon — TODO
//   /learnvis-icon-512.png    — 512×512 PWA icon — TODO
//   /favicon.ico              — classic favicon — TODO
//   /apple-touch-icon.png     — 180×180 for iOS — TODO

import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import logoImg from '@/assets/logo.png';

const HEIGHT_CLASS = {
  sm: 'h-10',  // 40px — compact navbars
  md: 'h-14',  // 56px — main navbar (default)
  lg: 'h-16',  // 64px — auth / landing hero
  xl: 'h-24',  // 96px — marketing / about hero
};

export function Logo({
  variant = 'full',
  size = 'md',
  className = '',
  asLink = true,
  to = '/',
}) {
  const content = (
    <img
      src={logoImg}
      alt="LearnVis Logo"
      className={cn(HEIGHT_CLASS[size] ?? HEIGHT_CLASS.md, 'w-auto object-contain', className)}
    />
  );

  const shouldLink = asLink && to !== null && to !== undefined;
  if (!shouldLink) return content;

  return (
    <Link
      to={to}
      aria-label="LearnVis — Home"
      className="inline-flex items-center"
    >
      {content}
    </Link>
  );
}

export default Logo;
