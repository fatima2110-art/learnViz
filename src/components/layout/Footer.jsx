import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Instagram, Youtube, Music2, MessageCircle } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';

const PRODUCT_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '/pricing', internal: true },
  { label: 'Subjects', href: '#subjects' },
  { label: 'Roadmap', href: '#roadmap' },
];

const COMPANY_LINKS = [
  { label: 'About', href: '/about', internal: true },
  { label: 'Blog', href: '#blog' },
  { label: 'Contact', href: 'mailto:contact@ptbsciencelab.com' },
  { label: 'Careers', href: '#careers' },
];

const LEGAL_LINKS = [
  { label: 'Terms', href: '#terms' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Cookies', href: '#cookies' },
];

const SOCIALS = [
  { label: 'Instagram', href: '#', Icon: Instagram },
  { label: 'YouTube', href: '#', Icon: Youtube },
  { label: 'TikTok', href: '#', Icon: Music2 },
  { label: 'WhatsApp', href: '#', Icon: MessageCircle },
];

function FooterLink({ href, internal, children }) {
  const className =
    'text-sm text-ink-muted hover:text-ink transition-colors duration-200 focus-visible:outline-none focus-visible:text-ink';
  if (internal) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function FooterColumn({ heading, links }) {
  return (
    <div>
      <h3 className="text-xs font-display font-semibold uppercase tracking-[0.12em] text-ink">
        {heading}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <FooterLink href={link.href} internal={link.internal}>
              {link.label}
            </FooterLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-4 text-sm text-ink-muted max-w-xs">
              Visual learning, made for Pakistan
            </p>
            <ul className="mt-5 flex items-center gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <motion.a
                    href={href}
                    aria-label={label}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className={cn(
                      'inline-flex h-9 w-9 items-center justify-center rounded-full',
                      'text-ink-muted hover:text-accent transition-colors duration-200',
                      'border border-border hover:border-accent/40',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn heading="Product" links={PRODUCT_LINKS} />
          <FooterColumn heading="Company" links={COMPANY_LINKS} />
          <FooterColumn heading="Legal" links={LEGAL_LINKS} />
        </div>

        {/* Contact section */}
        <div
          style={{
            borderTop: '1px solid #E5E7EB',
            marginTop: '32px',
            paddingTop: '24px',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
              📧 Contact us
            </div>
            <a
              href="mailto:contact@ptbsciencelab.com"
              style={{ fontSize: '13px', color: '#7B5EA7', textDecoration: 'none' }}
            >
              contact@ptbsciencelab.com
            </a>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const message = e.currentTarget.elements.message?.value?.trim();
              if (!message) return;
              window.location.href = `mailto:contact@ptbsciencelab.com?subject=PTB%20Science%20Lab%20message&body=${encodeURIComponent(message)}`;
            }}
            style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
          >
            <input
              name="message"
              placeholder="Send us a message..."
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1.5px solid #E5E7EB',
                fontSize: '13px',
                minWidth: '220px',
                outline: 'none',
                color: '#374151',
                background: 'white',
              }}
            />
            <button
              type="submit"
              style={{
                background: '#7B5EA7',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Send
            </button>
          </form>
        </div>

        {/* Bottom strip */}
        <div className="mt-8 pt-6 border-t border-border">
          <div className="flex flex-col items-center gap-4 text-sm text-ink-muted sm:flex-row sm:justify-between">
            <p className="text-center sm:text-left">
              © 2026 PTB Visual Learning Platform
            </p>
            <p className="text-center">
              Made in Pakistan <span aria-hidden="true">🇵🇰</span>
            </p>
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-full border border-border bg-canvas p-0.5 text-xs"
            >
              <button
                type="button"
                aria-pressed="true"
                className="rounded-full bg-ink px-3 py-1 font-medium text-white"
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed="false"
                className="rounded-full px-3 py-1 font-medium text-ink-muted hover:text-ink transition-colors"
              >
                UR
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
