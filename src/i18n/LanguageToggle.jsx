import { useLanguage } from './LanguageProvider';

/**
 * Reuses the exact pill visual style from the original footer toggle:
 * - 999px radius outer pill, 1px border, 2px padding
 * - active button: filled rounded-999 with strong text
 * - inactive button: transparent with muted text
 *
 * `tone` controls colour palette to match either the dark footer
 * surround ("dark") or a light navbar surround ("light").
 */
export function LanguageToggle({ tone = 'light', className }) {
  const { language, setLanguage } = useLanguage();

  const palette =
    tone === 'dark'
      ? {
          border: '#1E293B',
          bg: '#0F172A',
          activeBg: '#1E293B',
          activeText: '#F1F5F9',
          inactiveText: '#64748B',
        }
      : {
          border: '#EBE8E2',
          bg: '#FFFFFF',
          activeBg: '#F0EDFF',
          activeText: '#7B5EA7',
          inactiveText: '#6B6B72',
        };

  return (
    <div
      role="group"
      aria-label="Language"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: '999px',
        border: `1px solid ${palette.border}`,
        background: palette.bg,
        padding: '2px',
        fontSize: '12px',
      }}
    >
      {[
        { code: 'en', label: 'EN' },
        { code: 'ur', label: 'UR' },
      ].map(({ code, label }) => {
        const active = language === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => setLanguage(code)}
            style={{
              borderRadius: '999px',
              background: active ? palette.activeBg : 'transparent',
              padding: '4px 12px',
              fontWeight: 600,
              color: active ? palette.activeText : palette.inactiveText,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default LanguageToggle;
