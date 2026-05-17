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
  const { t } = useLanguage();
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
        background: '#0F172A',
        color: '#94A3B8',
        borderTop: '1px solid #1E293B',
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

          <FooterColumn heading={t('footer.product')} links={PRODUCT_LINKS} />
          <FooterColumn heading={t('footer.company')} links={COMPANY_LINKS} />
          <FooterColumn heading={t('footer.legal')} links={LEGAL_LINKS} />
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
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#F1F5F9',
                marginBottom: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Mail className="h-3.5 w-3.5" /> {t('footer.contactUs')}
            </div>
            <a
              href="mailto:contact@ptbsciencelab.com"
              style={{ display: 'block', fontSize: '13px', color: '#A78BFA', textDecoration: 'none' }}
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
              placeholder={t('footer.sendUsAMessage')}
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
              {t('footer.send')}
            </button>
          </form>
        </div>

        {/* Bottom strip */}
        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #1E293B' }}>
          <div
            className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between"
            style={{ fontSize: '14px', color: '#475569' }}
          >
            <p className="text-center sm:text-left">{t('footer.copyright')}</p>
            <p className="text-center">
              {t('footer.madeInPakistan')} <span aria-hidden="true">🇵🇰</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
