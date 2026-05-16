import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Sparkles,
  PlayCircle,
  Check,
  Languages,
  Smartphone,
  Wallet,
  BookOpen,
  TrendingUp,
  UserCheck,
  Play,
  Trophy,
  Calculator,
  Sprout,
  FlaskConical,
  Atom,
  ArrowRight,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import HeroSceneFallback from '@/components/landing/HeroSceneFallback';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const HeroScene = lazy(() => import('@/components/landing/HeroScene'));

/* ────────────────────────────────────────────────────────────
 * Animation primitives
 * ──────────────────────────────────────────────────────────── */

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

function Section({ children, className = '', id }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  return (
    <motion.section
      id={id}
      ref={ref}
      variants={sectionVariants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function SectionHeader({ eyebrow, title, subtitle, align = 'center' }) {
  return (
    <motion.div
      variants={itemVariants}
      className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}
    >
      <p className="text-xs uppercase tracking-[0.18em] text-accent font-medium">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-lg text-ink-muted">{subtitle}</p>}
    </motion.div>
  );
}

/* ────────────────────────────────────────────────────────────
 * A — Hero
 * ──────────────────────────────────────────────────────────── */

function HeroHeadline() {
  const words = ['Visualize.', 'Understand.', 'Master.'];
  return (
    <h1 className="font-display font-bold tracking-tight text-ink text-4xl md:text-5xl lg:text-7xl leading-[1.05]">
      {words.map((word, i) => (
        <motion.span
          key={word}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1],
            delay: 0.1 + i * 0.04,
          }}
          className="inline-block mr-2 lg:mr-4"
        >
          {i === 2 ? <span className="text-accent">{word}</span> : word}
        </motion.span>
      ))}
    </h1>
  );
}

function Hero() {
  const isLg = useMediaQuery('(min-width: 768px)');

  function handleWatchDemo() {
    document.getElementById('demo-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="relative min-h-[90vh] flex items-center">
      <div className="mx-auto max-w-7xl w-full px-6 py-20 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent-warm/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-accent-warm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Punjab Textbook Board · Class 9–12
            </motion.div>

            <div className="mt-6">
              <HeroHeadline />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl text-base lg:text-xl text-ink-muted"
            >
              Pakistan's first JSON-driven visual learning platform built for the PTB
              curriculum. Learn through animation, not memorization.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <Link to="/register">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Start Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="lg"
                onClick={handleWatchDemo}
                className="w-full sm:w-auto"
              >
                <PlayCircle className="h-5 w-5" /> Watch Demo
              </Button>
              <Link
                to="/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'transparent',
                  color: '#6B7280',
                  border: '1.5px solid #E5E7EB',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#7B5EA7';
                  e.currentTarget.style.borderColor = '#DDD0FF';
                  e.currentTarget.style.background = '#F0EDFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#6B7280';
                  e.currentTarget.style.borderColor = '#E5E7EB';
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <Shield size={14} /> Login as Admin
              </Link>
            </motion.div>
          </div>

          {/* Right — 3D scene or SVG fallback */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {isLg ? (
              <ErrorBoundary fallback={<HeroSceneFallback />}>
                <Suspense fallback={<HeroSceneFallback />}>
                  <HeroScene />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <HeroSceneFallback />
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function DemoSection() {
  const steps = [
    { step: '1', icon: '📚', title: 'Pick a topic', desc: 'Choose any chapter from Chemistry or Physics Class 9 curriculum.' },
    { step: '2', icon: '🎬', title: 'Play the animation', desc: 'Watch interactive SVG animations — atoms, electrons, forces, graphs.' },
    { step: '3', icon: '⭐', title: 'Review key points', desc: 'Quick-recall cards appear after each animation to test yourself.' },
  ];
  return (
    <section
      id="demo-section"
      style={{
        padding: '60px 20px',
        background: '#F5F0FF',
        borderRadius: '24px',
        margin: '40px 0',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          background: '#F0EDFF',
          color: '#7B5EA7',
          fontSize: '12px',
          fontWeight: 700,
          padding: '6px 16px',
          borderRadius: '999px',
          marginBottom: '16px',
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
        }}
      >
        How it works
      </div>
      <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#2D2B55', marginBottom: '12px' }}>
        See it in action
      </h2>
      <p
        style={{
          fontSize: '15px',
          color: '#6B7280',
          maxWidth: '500px',
          margin: '0 auto 36px',
          lineHeight: 1.7,
        }}
      >
        Open any topic, play the animation, adjust the slider — and watch chemistry and physics come alive.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          maxWidth: '760px',
          margin: '0 auto 36px',
        }}
      >
        {steps.map((s) => (
          <div
            key={s.step}
            style={{
              background: 'white',
              border: '1.5px solid #DDD0FF',
              borderRadius: '16px',
              padding: '20px 16px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>{s.icon}</div>
            <div style={{ fontWeight: 800, color: '#7B5EA7', fontSize: '12px', marginBottom: '6px' }}>
              STEP {s.step}
            </div>
            <div style={{ fontWeight: 700, color: '#1A1A2E', fontSize: '14px', marginBottom: '6px' }}>
              {s.title}
            </div>
            <div style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>{s.desc}</div>
          </div>
        ))}
      </div>

      <Link
        to="/register"
        style={{
          display: 'inline-block',
          background: '#7B5EA7',
          color: 'white',
          padding: '12px 28px',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        Start for free →
      </Link>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * B — Social proof
 * ──────────────────────────────────────────────────────────── */

const TRUST_BADGES = [
  { label: 'Punjab Board Aligned', Icon: Check },
  { label: 'Bilingual Content', Icon: Languages },
  { label: 'Mobile First', Icon: Smartphone },
  { label: 'Affordable Pricing', Icon: Wallet },
];

function SocialProof() {
  return (
    <Section className="py-12">
      <div className="mx-auto max-w-7xl px-6">
        <motion.p
          variants={itemVariants}
          className="text-center text-sm text-ink-muted"
        >
          Trusted by students across Pakistan
        </motion.p>
        <motion.ul
          variants={itemVariants}
          className="mt-5 flex flex-wrap items-center justify-center gap-3"
        >
          {TRUST_BADGES.map(({ label, Icon }) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-canvas px-4 py-2 text-sm text-ink-muted"
            >
              <Icon className="h-4 w-4 text-accent" />
              {label}
            </li>
          ))}
        </motion.ul>
      </div>
    </Section>
  );
}

/* ────────────────────────────────────────────────────────────
 * C — Features
 * ──────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    Icon: Sparkles,
    title: 'JSON-Powered Animations',
    description: 'Every concept comes alive through hand-crafted, template-driven animations.',
    tint: 'accent',
  },
  {
    Icon: BookOpen,
    title: 'PTB Curriculum Aligned',
    description: 'Every chapter, every topic — mapped 1:1 to the Punjab Board syllabus.',
    tint: 'math',
  },
  {
    Icon: Languages,
    title: 'Bilingual Content',
    description: 'Read explanations in English or Urdu — pick whichever clicks for you.',
    tint: 'bio',
  },
  {
    Icon: TrendingUp,
    title: 'Track Your Progress',
    description: 'See exactly which topics you have mastered and what is left to cover.',
    tint: 'chem',
  },
  {
    Icon: Wallet,
    title: 'Affordable Pakistani Pricing',
    description: 'Built for Pakistani wallets. JazzCash, EasyPaisa, and bank transfer accepted.',
    tint: 'phys',
  },
  {
    Icon: Smartphone,
    title: 'Works On Any Device',
    description: 'Mobile, tablet, or desktop — the experience travels with you.',
    tint: 'premium',
  },
];

const TINT_CLASS = {
  accent: { bg: 'bg-accent/10', text: 'text-accent' },
  math: { bg: 'bg-subject-math/10', text: 'text-subject-math' },
  bio: { bg: 'bg-subject-bio/10', text: 'text-subject-bio' },
  chem: { bg: 'bg-subject-chem/10', text: 'text-subject-chem' },
  phys: { bg: 'bg-subject-phys/10', text: 'text-subject-phys' },
  premium: { bg: 'bg-premium/10', text: 'text-premium' },
};

function FeatureCard({ Icon, title, description, tint }) {
  const t = TINT_CLASS[tint] ?? TINT_CLASS.accent;
  return (
    <motion.div variants={itemVariants}>
      <Card className="group h-full transition-all duration-200 hover:shadow-lift hover:border-accent/40">
        <div
          className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${t.bg} transition-transform duration-200 group-hover:scale-110`}
        >
          <Icon className={`h-6 w-6 ${t.text}`} />
        </div>
        <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-ink">
          {title}
        </h3>
        <p className="mt-2 text-sm text-ink-muted leading-relaxed">{description}</p>
      </Card>
    </motion.div>
  );
}

function Features() {
  return (
    <Section id="features" className="py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="Features"
          title="Everything you need to learn visually"
          subtitle="Built ground-up for the way Pakistani students actually study — no bloat, no fluff."
        />
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ────────────────────────────────────────────────────────────
 * D — Stats strip (replaces "How it works")
 * ──────────────────────────────────────────────────────────── */

const LANDING_STATS = [
  { num: '150+', label: 'Animated topics' },
  { num: '13', label: 'Chemistry chapters' },
  { num: '9', label: 'Physics chapters' },
  { num: '100%', label: 'PTB aligned' },
];

function StatsStrip() {
  return (
    <div
      style={{
        background: '#EDE4FF',
        borderRadius: '20px',
        padding: '32px 40px',
        margin: '40px 0',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '24px',
        textAlign: 'center',
      }}
    >
      {LANDING_STATS.map((s) => (
        <div key={s.label}>
          <div
            style={{
              fontSize: '32px',
              fontWeight: 800,
              color: '#5B3FA0',
              lineHeight: 1,
              marginBottom: '6px',
            }}
          >
            {s.num}
          </div>
          <div style={{ fontSize: '13px', color: '#7B5EA7', fontWeight: 600 }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * E — Subject preview cards (replaces inline Pricing + old SubjectsPreview)
 * ──────────────────────────────────────────────────────────── */

const LANDING_SUBJECTS = [
  {
    emoji: '⚗️',
    name: 'Chemistry',
    topics: '82 topics',
    color: '#5B3FA0',
    bg: '#F0EDFF',
    border: '#DDD0FF',
    items: ['Atomic Structure', 'Chemical Bonding', 'Acids & Bases', 'Electrochemistry'],
  },
  {
    emoji: '⚛️',
    name: 'Physics',
    topics: '68 topics',
    color: '#A04030',
    bg: '#FFF0EC',
    border: '#FFD4BC',
    items: ['Kinematics', "Newton's Laws", 'Magnetism', 'Thermal Properties'],
  },
  {
    emoji: '🌿',
    name: 'Biology',
    topics: 'Coming soon',
    color: '#276649',
    bg: '#EDFFF5',
    border: '#B8EDCF',
    items: ['Cell Biology', 'Tissues', 'Life Systems', 'Biodiversity'],
  },
  {
    emoji: '📐',
    name: 'Mathematics',
    topics: 'Coming soon',
    color: '#2A5A8A',
    bg: '#EBF4FF',
    border: '#C0DCFF',
    items: ['Algebra', 'Geometry', 'Trigonometry', 'Statistics'],
  },
];

function SubjectPreviewCards() {
  return (
    <div style={{ margin: '48px 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div
          style={{
            display: 'inline-block',
            background: '#EDE4FF',
            color: '#5B3FA0',
            fontSize: '12px',
            fontWeight: 700,
            padding: '6px 16px',
            borderRadius: '999px',
            marginBottom: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
          }}
        >
          What you will learn
        </div>
        <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1E1A3C', marginBottom: '10px' }}>
          Every concept, visualized
        </h2>
        <p style={{ fontSize: '15px', color: '#6B7280', maxWidth: '480px', margin: '0 auto' }}>
          PTB Class 9 curriculum covered with interactive animations you can control.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
        }}
      >
        {LANDING_SUBJECTS.map((s) => (
          <div
            key={s.name}
            style={{
              background: s.bg,
              border: `1.5px solid ${s.border}`,
              borderRadius: '18px',
              padding: '20px',
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>{s.emoji}</div>
            <div
              style={{
                fontWeight: 800,
                color: s.color,
                fontSize: '16px',
                marginBottom: '2px',
              }}
            >
              {s.name}
            </div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: s.color,
                opacity: 0.7,
                marginBottom: '12px',
              }}
            >
              {s.topics}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {s.items.map((item) => (
                <div
                  key={item}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    color: s.color,
                  }}
                >
                  <div
                    style={{
                      width: '5px',
                      height: '5px',
                      borderRadius: '50%',
                      background: s.color,
                      flexShrink: 0,
                    }}
                  />
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * D — How it works (REMOVED — kept const for legacy refs)
 * ──────────────────────────────────────────────────────────── */

const STEPS = [
  {
    n: 1,
    Icon: UserCheck,
    title: 'Pick your class & subject',
    description: 'Tell us your class and the subjects you are studying — we will match the syllabus.',
    bgClass: 'bg-subject-math',
  },
  {
    n: 2,
    Icon: Play,
    title: 'Watch concepts come alive',
    description: 'Press play and see animations explain what static text never could.',
    bgClass: 'bg-subject-bio',
  },
  {
    n: 3,
    Icon: Trophy,
    title: 'Master the curriculum',
    description: 'Track progress, revisit weak topics, and walk into exams confident.',
    bgClass: 'bg-subject-chem',
  },
];

function HowItWorks() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-12 lg:py-20 bg-surface border-y border-border">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          <SectionHeader
            eyebrow="How it works"
            title="Three steps. No friction."
            subtitle="From signup to your first animation in under a minute."
          />

          <div className="relative mt-16">
            {/* Animated connector line — desktop only */}
            <svg
              aria-hidden="true"
              className="hidden lg:block absolute left-0 right-0 top-8 mx-auto pointer-events-none"
              width="100%"
              height="2"
              viewBox="0 0 1000 2"
              preserveAspectRatio="none"
              style={{ width: 'calc(100% - 240px)', maxWidth: '900px', left: 0, right: 0 }}
            >
              <motion.line
                x1="0"
                y1="1"
                x2="1000"
                y2="1"
                stroke="#EBE8E2"
                strokeWidth="2"
                strokeDasharray="6 8"
                initial={{ pathLength: 0 }}
                animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
              />
            </svg>

            <ol className="relative grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
              {STEPS.map((step) => (
                <motion.li
                  key={step.n}
                  variants={itemVariants}
                  className="relative flex flex-col items-center text-center"
                >
                  <div
                    className={`relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-full ${step.bgClass} text-white font-display text-xl font-bold shadow-soft ring-4 ring-canvas`}
                  >
                    {step.n}
                  </div>
                  <div className="mt-5 inline-flex items-center justify-center gap-2 text-ink-muted">
                    <step.Icon className="h-4 w-4" />
                    <span className="text-xs uppercase tracking-[0.16em] font-medium">
                      Step {step.n}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-ink-muted leading-relaxed">
                    {step.description}
                  </p>
                </motion.li>
              ))}
            </ol>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * E — Subjects preview
 * ──────────────────────────────────────────────────────────── */

const SUBJECTS = [
  {
    name: 'Mathematics',
    nameUr: 'ریاضی',
    Icon: Calculator,
    color: 'math',
    blurb: 'From algebra to calculus — proofs you can actually see.',
  },
  {
    name: 'Biology',
    nameUr: 'حیاتیات',
    Icon: Sprout,
    color: 'bio',
    blurb: 'Cells, systems, and ecosystems brought to life on screen.',
  },
  {
    name: 'Chemistry',
    nameUr: 'کیمیا',
    Icon: FlaskConical,
    color: 'chem',
    blurb: 'Watch molecules react. No more memorizing equations blind.',
  },
  {
    name: 'Physics',
    nameUr: 'طبیعیات',
    Icon: Atom,
    color: 'phys',
    blurb: 'Forces, motion, and waves rendered as you would expect them.',
  },
];

const SUBJECT_TINT = {
  math: 'bg-subject-math/[0.08] hover:bg-subject-math/[0.16] text-subject-math',
  bio: 'bg-subject-bio/[0.08] hover:bg-subject-bio/[0.16] text-subject-bio',
  chem: 'bg-subject-chem/[0.08] hover:bg-subject-chem/[0.16] text-subject-chem',
  phys: 'bg-subject-phys/[0.08] hover:bg-subject-phys/[0.16] text-subject-phys',
};

function SubjectCard({ subject }) {
  const tint = SUBJECT_TINT[subject.color];
  return (
    <motion.div
      variants={itemVariants}
      className={`group relative aspect-[4/3] rounded-3xl border border-border p-8 overflow-hidden transition-colors duration-300 ${tint}`}
    >
      <div className="flex flex-col h-full">
        <subject.Icon
          className="h-12 w-12 transition-transform duration-300 group-hover:scale-110"
          strokeWidth={1.5}
        />

        <div className="mt-auto">
          <Badge variant="subtle" className="bg-surface/60 backdrop-blur-sm">
            Class 9–12
          </Badge>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
            {subject.name}
          </h3>
          <p className="mt-1 font-urdu text-xl text-ink-muted" dir="rtl">
            {subject.nameUr}
          </p>
          <p className="mt-3 text-sm text-ink-muted max-w-sm">{subject.blurb}</p>
        </div>

        <div className="absolute bottom-6 right-6 flex items-center gap-1.5 text-sm font-medium text-ink translate-x-3 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
          Explore <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </motion.div>
  );
}

function SubjectsPreview() {
  return (
    <Section className="py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="Subjects"
          title="Six subjects. One platform."
          subtitle="Featuring the four core sciences. CS and English are along for the ride too."
        />
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {SUBJECTS.map((s) => (
            <SubjectCard key={s.name} subject={s} />
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ────────────────────────────────────────────────────────────
 * F — Pricing teaser
 * ──────────────────────────────────────────────────────────── */

const PLANS = [
  {
    name: 'Free',
    badge: { label: 'Free', variant: 'subtle' },
    price: 'PKR 0',
    cadence: 'forever',
    features: ['3 free topics per chapter', 'Basic progress tracking', 'Mobile access'],
    cta: { label: 'Start Free', variant: 'ghost' },
    highlight: false,
  },
  {
    name: 'Monthly',
    badge: { label: 'Most Popular', variant: 'default', accent: true },
    price: 'PKR 499',
    cadence: 'per month',
    features: [
      'All topics unlocked',
      'All animations',
      'Urdu explanations',
      'Progress streaks',
      'No ads',
    ],
    cta: { label: 'Choose Monthly', variant: 'primary' },
    highlight: false,
  },
  {
    name: 'Yearly',
    ribbon: 'Best Value · Save PKR 1,989',
    price: 'PKR 3,999',
    cadence: 'per year',
    subPrice: '= PKR 333 / mo',
    features: [
      'All topics unlocked',
      'All animations',
      'Urdu explanations',
      'Progress streaks',
      'No ads',
      'Early access to new features',
    ],
    cta: { label: 'Choose Yearly', variant: 'primary' },
    highlight: true,
  },
];

function PricingCard({ plan }) {
  return (
    <motion.div
      variants={itemVariants}
      className={`relative flex flex-col rounded-2xl border bg-surface p-8 shadow-soft ${
        plan.highlight
          ? 'border-accent/60 lg:scale-105 shadow-lift'
          : 'border-border'
      }`}
    >
      {plan.ribbon && (
        <span className="absolute -top-3 right-6 inline-flex items-center rounded-full bg-accent-warm px-3 py-1 text-xs font-semibold text-white shadow-soft">
          {plan.ribbon}
        </span>
      )}

      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
          {plan.name}
        </h3>
        {plan.badge && (
          <Badge variant={plan.badge.variant}>
            {plan.badge.accent ? (
              <span className="text-accent">{plan.badge.label}</span>
            ) : (
              plan.badge.label
            )}
          </Badge>
        )}
      </div>

      <div className="mt-6">
        <p className="font-display text-4xl font-bold tracking-tight text-ink">
          {plan.price}
          <span className="ml-2 text-base font-normal text-ink-muted">/ {plan.cadence}</span>
        </p>
        {plan.subPrice && (
          <p className="mt-1 text-sm text-ink-muted">{plan.subPrice}</p>
        )}
      </div>

      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-ink">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-premium" />
            {f}
          </li>
        ))}
      </ul>

      <Link to="/register" className="mt-8 block">
        <Button variant={plan.cta.variant} size="lg" className="w-full">
          {plan.cta.label}
        </Button>
      </Link>
    </motion.div>
  );
}

function Pricing() {
  return (
    <Section className="py-12 lg:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="Pricing"
          title="Simple pricing. Real value."
          subtitle="Start free. Upgrade when you want everything unlocked. Cancel anytime."
        />
        <div className="mx-auto mt-12 max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6 lg:items-stretch">
          {PLANS.map((p) => (
            <PricingCard key={p.name} plan={p} />
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-ink-muted">
          Pay via JazzCash, EasyPaisa, or bank transfer. Cancel anytime.
        </p>
      </div>
    </Section>
  );
}

/* ────────────────────────────────────────────────────────────
 * G — Pull quote
 * ──────────────────────────────────────────────────────────── */

function PullQuote() {
  return (
    <Section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.figure
          variants={itemVariants}
          className="relative mx-auto max-w-3xl text-center"
        >
          <span
            aria-hidden="true"
            className="absolute -top-8 left-1/2 -translate-x-1/2 font-display text-[160px] leading-none text-ink/[0.06] select-none"
          >
            “
          </span>
          <blockquote className="relative font-display italic text-2xl lg:text-3xl tracking-tight text-ink leading-snug">
            Education shouldn't feel like memorizing — it should feel like discovering.
          </blockquote>
          <figcaption className="mt-6 text-sm text-ink-muted">
            — The PTB Visual team
          </figcaption>
        </motion.figure>
      </div>
    </Section>
  );
}

/* ────────────────────────────────────────────────────────────
 * H — Final CTA
 * ──────────────────────────────────────────────────────────── */

function FinalCTA() {
  return (
    <Section className="py-16 lg:py-24 bg-gradient-to-br from-canvas via-canvas to-accent/5">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <motion.h2
          variants={itemVariants}
          className="font-display text-4xl lg:text-6xl font-semibold tracking-tight text-ink"
        >
          Start learning today
        </motion.h2>
        <motion.p variants={itemVariants} className="mt-4 text-lg text-ink-muted">
          Join thousands of Pakistani students learning visually.
        </motion.p>
        <motion.div variants={itemVariants} className="mt-10">
          <Link to="/register">
            <Button variant="primary" size="lg">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
        <motion.p variants={itemVariants} className="mt-6 text-sm text-ink-muted">
          No credit card required · 3 free topics per chapter forever
        </motion.p>
      </div>
    </Section>
  );
}

/* ────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <>
      <Hero />
      <div className="mx-auto max-w-6xl px-6">
        <StatsStrip />
      </div>
      <SocialProof />
      <div className="mx-auto max-w-6xl px-6">
        <DemoSection />
      </div>
      <Features />
      <div className="mx-auto max-w-6xl px-6">
        <SubjectPreviewCards />
      </div>
      <PullQuote />
      <FinalCTA />
    </>
  );
}
