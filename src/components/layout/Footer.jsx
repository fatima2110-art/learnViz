import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Instagram, Youtube, Music2, MessageCircle } from 'lucide-react';
import { Logo } from '@/components/Logo';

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

const linkStyle = {
  color: '#94A3B8',
  fontSize: '14px',
  textDecoration: 'none',
  transition: 'color 0.2s',
  display: 'inline-block',
};

function FooterLink({ href, internal, children }) {
  const onMouseEnter = (e) => (e.currentTarget.style.color = '#F1F5F9');
  const onMouseLeave = (e) => (e.currentTarget.style.color = '#94A3B8');
  if (internal) {
    return (
      <Link to={href} style={linkStyle} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} style={linkStyle} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      {children}
    </a>
  );
}

function FooterColumn({ heading, links }) {
  return (
    <div>
      <h3
        style={{
          color: '#F1F5F9',
          fontWeight: 700,
          fontSize: '12px',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontFamily: 'Space Grotesk, sans-serif',
        }}
      >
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
    <footer
      style={{
        background: '#0F172A',
        color: '#94A3B8',
        borderTop: '1px solid #1E293B',
      }}
    >
      <div className="mx-auto max-w-6xl px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <div style={{ color: '#F1F5F9', fontWeight: 700 }}>
              <Logo />
            </div>
            <p style={{ marginTop: '16px', fontSize: '14px', color: '#64748B', maxWidth: '20rem' }}>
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
                    style={{
                      display: 'inline-flex',
                      width: '36px',
                      height: '36px',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '8px',
                      color: '#64748B',
                      border: '1px solid #1E293B',
                      transition: 'color 0.2s, border-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#F1F5F9';
                      e.currentTarget.style.borderColor = '#334155';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = '#64748B';
                      e.currentTarget.style.borderColor = '#1E293B';
                    }}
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
            marginTop: '32px',
            background: '#1E293B',
            borderRadius: '12px',
            padding: '16px 20px',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#F1F5F9', marginBottom: '4px' }}>
              📧 Contact us
            </div>
            <a
              href="mailto:contact@ptbsciencelab.com"
              style={{ fontSize: '13px', color: '#A78BFA', textDecoration: 'none' }}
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
                border: '1px solid #334155',
                fontSize: '13px',
                minWidth: '220px',
                outline: 'none',
                color: '#F1F5F9',
                background: '#1E293B',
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
        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #1E293B' }}>
          <div
            className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between"
            style={{ fontSize: '14px', color: '#475569' }}
          >
            <p className="text-center sm:text-left">© 2026 PTB Visual Learning Platform</p>
            <p className="text-center">
              Made in Pakistan <span aria-hidden="true">🇵🇰</span>
            </p>
            <div
              role="group"
              aria-label="Language"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                borderRadius: '999px',
                border: '1px solid #1E293B',
                background: '#0F172A',
                padding: '2px',
                fontSize: '12px',
              }}
            >
              <button
                type="button"
                aria-pressed="true"
                style={{
                  borderRadius: '999px',
                  background: '#1E293B',
                  padding: '4px 12px',
                  fontWeight: 600,
                  color: '#F1F5F9',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed="false"
                style={{
                  borderRadius: '999px',
                  padding: '4px 12px',
                  fontWeight: 600,
                  color: '#64748B',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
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
