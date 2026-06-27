import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Instagram, Youtube, Music2, MessageCircle, Mail } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageProvider';

const PRODUCT_LINKS = [
  { key: 'footer.features', href: '#features' },
  { key: 'footer.pricing', href: '/pricing', internal: true },
  { key: 'footer.subjects', href: '#subjects' },
  { key: 'footer.roadmap', href: '#roadmap' },
];

const COMPANY_LINKS = [
  { key: 'footer.about', href: '/about', internal: true },
  { key: 'footer.blog', href: '#blog' },
  { key: 'footer.contact', href: 'mailto:contact@ptbsciencelab.com' },
  { key: 'footer.careers', href: '#careers' },
];

const LEGAL_LINKS = [
  { key: 'footer.terms', href: '#terms' },
  { key: 'footer.privacy', href: '#privacy' },
  { key: 'footer.cookies', href: '#cookies' },
];

const SOCIALS = [
  { label: 'Instagram', href: '#', Icon: Instagram },
  { label: 'YouTube', href: '#', Icon: Youtube },
  { label: 'TikTok', href: '#', Icon: Music2 },
  { label: 'WhatsApp', href: '#', Icon: MessageCircle },
];

const linkStyle = {
  color: '#64748B',
  fontSize: '14px',
  textDecoration: 'none',
  transition: 'color 0.2s',
  display: 'inline-block',
};

function FooterLink({ href, internal, children }) {
  const onMouseEnter = (e) => (e.currentTarget.style.color = '#0EA5E9');
  const onMouseLeave = (e) => (e.currentTarget.style.color = '#64748B');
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
  const { t } = useLanguage();
  return (
    <div>
      <h3
        style={{
          color: '#0F172A',
          fontWeight: 700,
          fontSize: '12px',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          fontFamily: 'Plus Jakarta Sans, sans-serif',
        }}
      >
        {heading}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.key}>
            <FooterLink href={link.href} internal={link.internal}>
              {t(link.key)}
            </FooterLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer
      style={{
        background: '#F8FAFC',
        color: '#64748B',
        borderTop: '1px solid #E2E8F0',
      }}
    >
      <div className="mx-auto max-w-6xl px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <div>
              <Logo variant="full" size="sm" />
            </div>
            <p style={{ marginTop: '16px', fontSize: '14px', color: '#64748B', maxWidth: '20rem' }}>
              {t('footer.tagline')}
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
                      border: '1px solid #E2E8F0',
                      transition: 'color 0.2s, border-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = '#0EA5E9';
                      e.currentTarget.style.borderColor = '#BAE6FD';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = '#64748B';
                      e.currentTarget.style.borderColor = '#E2E8F0';
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn heading={t('footer.product')} links={PRODUCT_LINKS} />
          <FooterColumn heading={t('footer.company')} links={COMPANY_LINKS} />
          <FooterColumn heading={t('footer.legal')} links={LEGAL_LINKS} />
        </div>

        {/* Bottom strip */}
        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #E2E8F0' }}>
          <div
            className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between"
            style={{ fontSize: '14px', color: '#64748B' }}
          >
            <p className="text-center sm:text-left">{t('footer.copyright')}</p>
            <p className="text-center">
              Developed by{' '}
              <a
                href="https://codenexusltd.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0EA5E9', fontWeight: 600, textDecoration: 'none' }}
              >
                codenexusltd
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
