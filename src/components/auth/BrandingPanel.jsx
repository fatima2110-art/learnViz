import { AuthIllustration } from '@/components/auth/AuthIllustration';

// Decorative auth side-panel — the "See the science / Understand it" surface
// shared by the Login page (panel-left, full half) and the Signup page
// (panel-right, narrower). It composes the reusable AuthIllustration with the
// tagline headline.
//
// `compact` (Signup): the headline is handed to AuthIllustration as a flow item
// so headline · illustration · quote distribute evenly down the narrow column.
// Default (Login): the headline is an overlay pinned to the top of the
// half-width panel — unchanged.
export function BrandingPanel({ t, compact = false }) {
  if (compact) {
    const header = (
      <div>
        <p className="font-display text-2xl leading-tight tracking-tight text-ink">
          {t('login.tagline')}
        </p>
        <p className="font-display text-2xl leading-tight tracking-tight text-accent">
          {t('login.tagline2')}
        </p>
      </div>
    );

    return <AuthIllustration compact header={header} />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden flex flex-col">
      <div className="flex-1 min-h-0">
        <AuthIllustration />
      </div>

      <div className="absolute top-12 left-12 right-12 z-10">
        <p className="font-display text-3xl leading-tight tracking-tight text-ink">
          {t('login.tagline')}
        </p>
        <p className="font-display text-3xl leading-tight tracking-tight text-accent">
          {t('login.tagline2')}
        </p>
      </div>
    </div>
  );
}

export default BrandingPanel;
