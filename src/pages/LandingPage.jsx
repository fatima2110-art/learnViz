import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  PlayCircle,
  FlaskConical,
  Atom as AtomIcon,
  Sprout,
  Calculator,
  ArrowRight,
  Film,
  TrendingUp,
  BookOpen,
  UserPlus,
  Upload,
  Clock,
  KeyRound,
  Building2,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import HeroSceneFallback from '@/components/landing/HeroSceneFallback';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useLanguage } from '@/i18n/LanguageProvider';

const HeroScene = lazy(() => import('@/components/landing/HeroScene'));

/* ────────────────────────────────────────────────────────────
 * Motion presets
 * ──────────────────────────────────────────────────────────── */

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

/* ────────────────────────────────────────────────────────────
 * Hero — atom centerpiece + 4 floating subject orbs
 * ──────────────────────────────────────────────────────────── */

const HERO_ORBS = [
  {
    key: 'chemistry',
    Icon: FlaskConical,
    name: 'Chemistry',
    size: 76,
    iconSize: 30,
    position: 'left-[4%] bottom-[42%]',
    delay: 0,
    bg: '#E6F4EA',
    border: '#A7F3D0',
    accent: '#059669',
    opacity: 1,
  },
  {
    key: 'physics',
    Icon: AtomIcon,
    name: 'Physics',
    size: 76,
    iconSize: 30,
    position: 'right-[4%] bottom-[42%]',
    delay: 1.5,
    bg: '#FFE4D8',
    border: '#FFBB99',
    accent: '#A04030',
    opacity: 1,
  },
  {
    key: 'biology',
    Icon: Sprout,
    name: 'Biology',
    size: 58,
    iconSize: 24,
    position: 'left-[18%] bottom-[20%]',
    delay: 0.5,
    bg: '#D4FFEC',
    border: '#88DDAF',
    accent: '#276649',
    opacity: 0.85,
  },
  {
    key: 'maths',
    Icon: Calculator,
    name: 'Maths',
    size: 58,
    iconSize: 24,
    position: 'right-[18%] bottom-[20%]',
    delay: 2,
    bg: '#D4E8FF',
    border: '#99CAFF',
    accent: '#2A5A8A',
    opacity: 0.85,
  },
];

function HeroOrb({ Icon, name, size, iconSize, position, delay, bg, border, accent, opacity }) {
  return (
    <motion.div
      className={`absolute ${position} flex flex-col items-center gap-2 z-[3] cursor-default select-none`}
      style={{ opacity }}
      animate={{ y: [0, -12, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}
      whileHover={{ scale: 1.08, transition: { duration: 0.2 } }}
    >
      <div
        className="flex items-center justify-center rounded-full transition-shadow hover:shadow-[0_14px_36px_rgba(16,185,129,0.25)]"
        style={{
          width: size,
          height: size,
          background: bg,
          border: `2px solid ${border}`,
          boxShadow: `0 10px 30px ${accent}33`,
        }}
      >
        <Icon style={{ color: accent, width: iconSize, height: iconSize }} strokeWidth={1.7} />
      </div>
      <span
        className="text-[11px] font-bold tracking-[0.07em] uppercase"
        style={{ color: accent }}
      >
        {name}
      </span>
    </motion.div>
  );
}

function Hero() {
  const { t, language } = useLanguage();
  const isUrdu = language === 'ur';
  function handleHowItWorks(e) {
    e.preventDefault();
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section
      className="relative overflow-hidden flex flex-col items-center pt-[52px] px-6 pb-16"
      style={{
        minHeight: '640px',
        background: 'linear-gradient(160deg, #F0FDF4 0%, #E6F4EA 50%, #F8FAFC 100%)',
      }}
    >
      {/* Background blobs */}
      <motion.div
        aria-hidden="true"
        className="absolute top-[-100px] right-[-80px] w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(56,189,248,0.18) 0%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-[-60px] left-[-80px] w-[360px] h-[360px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(14,165,233,0.15) 0%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
          repeatType: 'reverse',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute top-[30%] left-[20%] w-[200px] h-[200px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(56,189,248,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Center content — staggered */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-[5] text-center max-w-[580px] mx-auto"
      >
        {/* Badge pill */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-sm border rounded-full px-3.5 py-1.5"
          style={{ borderColor: 'rgba(16, 185, 129, 0.15)' }}
        >
          <motion.span
            className="block w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: '#10B981' }}
            animate={{ opacity: [1, 0.5, 1], scale: [1, 1.4, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span
            className={`text-[10px] font-bold tracking-[0.1em] uppercase ${isUrdu ? 'font-urdu' : ''}`}
            style={{ color: '#059669' }}
          >
            {t('landing.badge')}
          </span>
        </motion.div>

        {/* H1 */}
        <motion.h1
          variants={itemVariants}
          className={`font-black text-brand-900 leading-[1.1] tracking-[-0.03em] mt-4 mb-4 ${
            isUrdu ? 'font-urdu' : 'font-sora'
          }`}
          style={{ fontSize: isUrdu ? 'clamp(28px, 6vw, 42px)' : 'clamp(34px, 7vw, 50px)' }}
        >
          <span className="block">{t('landing.heroLine1')}</span>
          <span
            className="block bg-clip-text text-transparent"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10B981 50%, #34D399 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {t('landing.heroLine2')}
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className={`text-gray-500 leading-[1.75] max-w-[460px] mx-auto mb-7 ${
            isUrdu ? 'font-urdu text-base' : 'text-sm'
          }`}
        >
          {t('landing.subtitle')}
        </motion.p>

        {/* Buttons */}
        <motion.div variants={itemVariants} className="flex gap-3 justify-center flex-wrap">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 text-white px-7 py-3.5 rounded-xl text-sm font-bold transition hover:-translate-y-0.5 no-underline"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
              boxShadow: '0 6px 20px rgba(16,185,129,0.3)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 28px rgba(16,185,129,0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(16,185,129,0.3)';
            }}
          >
            {t('landing.startForFree')} <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={handleHowItWorks}
            className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border-[1.5px] px-5 py-3.5 rounded-xl text-sm font-semibold transition hover:bg-white"
            style={{
              color: '#059669',
              borderColor: 'rgba(16, 185, 129, 0.25)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.25)';
            }}
          >
            <PlayCircle className="w-4 h-4" /> {t('landing.howItWorks')}
          </button>
        </motion.div>
      </motion.div>

      {/* Hero scene — atom + floating orbs */}
      <div className="relative w-full mt-7 flex items-end justify-center" style={{ height: 320, marginBottom: 0 }}>
        {HERO_ORBS.map((orb) => (
          <HeroOrb key={orb.key} {...orb} />
        ))}
        <div className="relative w-[300px] h-[300px] z-[2]">
          <ErrorBoundary fallback={<HeroSceneFallback />}>
            <Suspense fallback={<HeroSceneFallback />}>
              <HeroScene />
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[10] flex flex-col items-center gap-1">
        <motion.div
          className="w-px h-8 origin-top"
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, #7DD3FC 100%)',
          }}
          animate={{ scaleY: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <span className="text-[9px] tracking-[0.12em] uppercase text-brand-400 font-bold">
          {t('landing.scroll')}
        </span>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * Stats band — overlaps the hero atom
 * ──────────────────────────────────────────────────────────── */

const STATS = [
  { num: '150+', labelKey: 'landing.statAnimated',  color: 'text-brand-600' },
  { num: '13',   labelKey: 'landing.statChemistry', color: 'text-subject-phys-accent' },
  { num: '9',    labelKey: 'landing.statPhysics',   color: 'text-subject-bio-accent' },
  { num: '100%', labelKey: 'landing.statPTB',       color: 'text-subject-math-accent' },
];

function StatsBand() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <section ref={ref} className="bg-white px-6 py-10 relative z-[3]">
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[720px] mx-auto mt-4 grid grid-cols-2 sm:grid-cols-4 rounded-[20px] overflow-hidden border border-brand-200/40"
        style={{
          background: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
          boxShadow: '0 8px 32px rgba(14,165,233,0.1)',
        }}
      >
        {STATS.map((s, i) => (
          <motion.div
            key={s.labelKey}
            variants={itemVariants}
            className="py-6 px-4 text-center relative"
            style={{
              borderRight: i < STATS.length - 1 ? '1px solid rgba(14,165,233,0.15)' : 'none',
            }}
          >
            <div
              className={`font-sora text-3xl font-black tracking-[-0.04em] mb-1 ${s.color}`}
            >
              {s.num}
            </div>
            <div className="text-[11px] text-gray-400 font-medium">{t(s.labelKey)}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * Subjects grid
 * ──────────────────────────────────────────────────────────── */

const SUBJECTS = [
  {
    key: 'chem',
    Icon: FlaskConical,
    name: 'Chemistry',
    meta: '82 topics · 13 chapters',
    status: 'Active',
    topics: ['Atomic Structure', 'Chemical Bonding', 'Acids & Bases', 'Electrochemistry'],
    to: '/subject/chemistry',
    bg: '#E6F4EA',
    border: '#A7F3D0',
    accent: '#059669',
    text: '#047857',
    progressEnd: '#34D399',
  },
  {
    key: 'phys',
    Icon: AtomIcon,
    name: 'Physics',
    meta: '68 topics · 9 chapters',
    status: 'Active',
    topics: ['Kinematics', "Newton's Laws", 'Thermodynamics', 'Magnetism'],
    to: '/subject/physics',
    bg: '#FFE4D8',
    border: '#FFBB99',
    accent: '#A04030',
    text: '#7A2010',
    progressEnd: '#FCA5A5',
  },
  {
    key: 'bio',
    Icon: Sprout,
    name: 'Biology',
    meta: 'Coming soon',
    status: 'Active',
    topics: ['Cell Biology', 'Tissues', 'Life Systems', 'Biodiversity'],
    to: '#',
    disabled: true,
    bg: '#D4FFEC',
    border: '#88DDAF',
    accent: '#276649',
    text: '#134430',
    progressEnd: '#6EE7B7',
  },
  {
    key: 'math',
    Icon: Calculator,
    name: 'Mathematics',
    meta: 'Coming soon',
    status: 'Active',
    topics: ['Algebra', 'Geometry', 'Trigonometry', 'Statistics'],
    to: '#',
    disabled: true,
    bg: '#D4E8FF',
    border: '#99CAFF',
    accent: '#2A5A8A',
    text: '#0F3A6A',
    progressEnd: '#93C5FD',
  },
];

function SubjectCard({ subject }) {
  const {
    Icon, name, meta, status, topics,
    accent, to, disabled
  } = subject;

  return (
    <motion.div
      whileHover={disabled ? {} : {
        y: -6,
        boxShadow: '0 12px 30px rgba(14,165,233,0.12)',
        borderColor: accent,
        transition: { duration: 0.25, ease: 'easeOut' },
      }}
      className={`relative flex flex-col rounded-2xl p-5 overflow-hidden h-full bg-white border border-slate-200/80 shadow-sm ${disabled ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
      style={{
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Accent colored top hairline */}
      <div 
        className="position-absolute top-0 start-0 end-0 h-[4px]" 
        style={{ background: accent }}
      />

      <div className="flex items-center gap-3 mb-3 mt-1">
        <div 
          className="d-flex align-items-center justify-content-center rounded-3 p-2" 
          style={{ background: `${accent}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: accent }} strokeWidth={2} />
        </div>
        <div>
          <div className="text-[15px] font-extrabold text-slate-800" style={{ letterSpacing: '-0.01em' }}>
            {name}
          </div>
          <div className="text-[11px] font-semibold text-slate-400">
            {meta}
          </div>
        </div>
      </div>

      <ul className="flex flex-col gap-2 list-none flex-1 mt-2 mb-4 p-0">
        {topics.map((topic) => (
          <li
            key={topic}
            className="flex items-center gap-2 text-[12px] font-medium text-slate-600"
          >
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: accent }}
            />
            {topic}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between mt-auto border-top pt-3 border-slate-100">
        <span
          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
          style={{
            background: `${accent}15`,
            color: accent,
          }}
        >
          {status}
        </span>
        
        {!disabled && (
          <span className="text-[11px] font-bold text-sky-600 d-flex align-items-center gap-1">
            Explore <ArrowRight size={12} />
          </span>
        )}
      </div>
    </motion.div>
  );
}

function SubjectsGrid() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <section
      ref={ref}
      className="py-10 px-6 bg-[#FAFBFF] relative"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(to right, transparent 0%, rgba(167,139,250,0.3) 50%, transparent 100%)',
        }}
      />

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="text-center mb-8"
      >
        <motion.span
          variants={itemVariants}
          className="inline-block text-[10px] font-bold uppercase tracking-[0.1em] px-3.5 py-1.5 rounded-full"
          style={{ backgroundColor: '#E6F4EA', color: '#059669' }}
        >
          {t('landing.whatYouLearn')}
        </motion.span>
        <motion.h2
          variants={itemVariants}
          className="font-sora text-[28px] font-black tracking-[-0.04em] text-brand-900 mt-3 mb-2"
        >
          {t('landing.everyConcept')}
        </motion.h2>
        <motion.p
          variants={itemVariants}
          className="text-[13px] text-gray-400 max-w-[420px] mx-auto"
        >
          {t('landing.subjectsDesc')}
        </motion.p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[1100px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {SUBJECTS.map((s) => (
          <motion.div
            key={s.key}
            variants={itemVariants}
            style={{ perspective: '900px' }}
          >
            <SubjectCard subject={s} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * Features
 * ──────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    Icon: Film,
    iconBg: 'bg-brand-100',
    iconColor: 'text-brand-700',
    glow: 'bg-brand-400',
    linkColor: 'text-brand-600',
    title: 'Interactive animations',
    desc:
      'Every topic gets a unique, scientifically-accurate animation. Pause, rewind, adjust the speed, and use sliders to change variables and watch the outcome update in real time.',
  },
  {
    Icon: TrendingUp,
    iconBg: 'bg-[#E8F8F0]',
    iconColor: 'text-[#3A9E6E]',
    glow: 'bg-[#6EE7B7]',
    linkColor: 'text-[#3A9E6E]',
    title: 'Smart progress tracking',
    desc:
      'Real-time analytics for completed topics, learning streaks, chapter coverage, and weak areas — all on one clean dashboard.',
  },
  {
    Icon: BookOpen,
    iconBg: 'bg-[#FFF5F0]',
    iconColor: 'text-[#A04030]',
    glow: 'bg-[#FCA5A5]',
    linkColor: 'text-[#A04030]',
    title: '100% PTB curriculum',
    desc:
      'Every topic is aligned with the Punjab Textbook Board Class 9–12 curriculum — same chapters, same sequence, same diagrams. Exam-ready.',
  },
];

function FeatureCard({ Icon, iconBg, iconColor, glow, linkColor, title, desc }) {
  const { t } = useLanguage();
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{
        y: -10,
        rotateX: -6,
        rotateY: 4,
        scale: 1.02,
        transition: { type: 'spring', stiffness: 260, damping: 20 },
      }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="group cursor-default p-8 rounded-[24px] bg-white border border-brand-200/30 shadow-[0_4px_24px_rgba(123,94,167,0.06)] hover:shadow-[0_24px_60px_rgba(123,94,167,0.18)] hover:border-brand-300/60 relative overflow-hidden transition-all duration-300 ease-out"
    >
      {/* Corner glow */}
      <div
        aria-hidden="true"
        className={`absolute top-[-40px] right-[-40px] w-[140px] h-[140px] rounded-full opacity-[0.12] pointer-events-none ${glow}`}
      />

      <div className="relative z-10 flex flex-col items-start text-left">
        <motion.div
          whileHover={{ scale: 1.15 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className={`w-14 h-14 rounded-[18px] flex items-center justify-center mb-5 ${iconBg}`}
        >
          <Icon className={`w-7 h-7 ${iconColor}`} strokeWidth={1.8} />
        </motion.div>

        <h3 className="font-sora text-[20px] font-extrabold tracking-[-0.02em] text-brand-900 mb-2">
          {title}
        </h3>
        <p className="text-[14px] text-gray-500 leading-[1.7] mb-5">{desc}</p>

        <div
          className={`flex items-center gap-1.5 text-[13px] font-semibold ${linkColor} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
        >
          {t('landing.explore')} <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </motion.div>
  );
}

/* ────────────────────────────────────────────────────────────
 * How it works — the flow for each user type
 * ──────────────────────────────────────────────────────────── */

function FlowCard({ accent, bg, border, title, steps }) {
  return (
    <motion.div
      variants={itemVariants}
      className="flex flex-col rounded-[18px] p-6 h-full"
      style={{ background: bg, border: `1.5px solid ${border}` }}
    >
      <div
        className="font-sora text-[17px] font-extrabold mb-5"
        style={{ color: accent }}
      >
        {title}
      </div>
      <ol className="flex flex-col gap-4 list-none m-0 p-0">
        {steps.map((step, i) => {
          const StepIcon = step.Icon;
          const isLast = i === steps.length - 1;
          return (
            <li key={step.label} className="relative flex items-start gap-3.5">
              {/* Connector line */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute left-[17px] top-[36px] bottom-[-16px] w-[2px] rounded-full"
                  style={{ background: border }}
                />
              )}
              <span
                className="relative z-[1] inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={{ background: 'white', border: `1.5px solid ${border}`, color: accent }}
              >
                <StepIcon size={16} strokeWidth={2} />
              </span>
              <div className="pt-1.5">
                <span className="text-[13.5px] font-semibold leading-snug" style={{ color: '#3A3A4E' }}>
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}

function HowItWorks() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  const studentSteps = [
    { Icon: UserPlus, label: t('howItWorks.student1') },
    { Icon: Upload, label: t('howItWorks.student2') },
    { Icon: Clock, label: t('howItWorks.student3') },
    { Icon: KeyRound, label: t('howItWorks.student4') },
    { Icon: BookOpen, label: t('howItWorks.student5') },
  ];
  const academySteps = [
    { Icon: Building2, label: t('howItWorks.academy1') },
    { Icon: Upload, label: t('howItWorks.academy2') },
    { Icon: Clock, label: t('howItWorks.academy3') },
    { Icon: LayoutDashboard, label: t('howItWorks.academy4') },
    { Icon: Users, label: t('howItWorks.academy5') },
  ];

  return (
    <section ref={ref} id="how-it-works" className="py-16 px-6 bg-white relative">
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="text-center mb-10 max-w-[640px] mx-auto"
      >
        <motion.span
          variants={itemVariants}
          className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] px-4 py-1.5 rounded-full mb-4"
          style={{ backgroundColor: '#E6F4EA', color: '#059669' }}
        >
          {t('howItWorks.badge')}
        </motion.span>
        <motion.h2
          variants={itemVariants}
          className="font-sora text-[30px] font-black tracking-[-0.04em] text-brand-900 mb-3 leading-[1.1]"
        >
          {t('howItWorks.title')}
        </motion.h2>
        <motion.p
          variants={itemVariants}
          className="text-[15px] text-gray-500 leading-[1.7] max-w-[520px] mx-auto"
        >
          {t('howItWorks.subtitle')}
        </motion.p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[860px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <FlowCard
          title={t('howItWorks.studentTitle')}
          steps={studentSteps}
          accent="#059669"
          bg="#E6F4EA"
          border="#A7F3D0"
        />
        <FlowCard
          title={t('howItWorks.academyTitle')}
          steps={academySteps}
          accent="#276649"
          bg="#EEFBF4"
          border="#88DDAF"
        />
      </motion.div>
    </section>
  );
}

function Features() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <section
      ref={ref}
      id="what-you-learn"
      className="py-20 px-6 bg-gradient-to-b from-white via-[#FAFBFF] to-white relative overflow-hidden"
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="absolute top-[10%] right-[5%] w-[260px] h-[260px] rounded-full pointer-events-none -z-0"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="relative z-10 text-center mb-14 max-w-[640px] mx-auto"
      >
        <motion.span
          variants={itemVariants}
          className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] px-4 py-1.5 rounded-full mb-4"
          style={{ backgroundColor: '#E6F4EA', color: '#059669' }}
        >
          {t('landing.whyVisioLab')}
        </motion.span>
        <motion.h2
          variants={itemVariants}
          className="font-sora text-[40px] font-black tracking-[-0.04em] text-brand-900 mb-3 leading-[1.05]"
        >
          {t('landing.builtForLearn')}
          <em className="not-italic" style={{ color: '#059669' }}>{t('landing.builtForLearn2')}</em>
        </motion.h2>
        <motion.p
          variants={itemVariants}
          className="text-[15px] text-gray-500 leading-[1.7] max-w-[520px] mx-auto"
        >
          {t('landing.builtSubtitle')}
        </motion.p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[1100px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10"
      >
        {FEATURES.map((f) => (
          <FeatureCard key={f.title} {...f} />
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * CTA
 * ──────────────────────────────────────────────────────────── */

function CTA() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <section
      ref={ref}
      className="py-12 px-6 text-center relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #E6F4EA 0%, #E6EEFF 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="absolute top-[-60px] right-[-60px] w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="relative z-[1] max-w-[560px] mx-auto"
      >
        <motion.h2
          variants={itemVariants}
          className="font-sora text-[28px] font-black tracking-[-0.04em] text-brand-900 mb-2.5"
        >
          {t('landing.ctaTitle')}
        </motion.h2>
        <motion.p variants={itemVariants} className="text-sm text-gray-500 mb-6">
          {t('landing.ctaSubtitle')}
        </motion.p>
        <motion.div variants={itemVariants} className="flex gap-3 justify-center flex-wrap">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 text-white px-7 py-3.5 rounded-xl text-sm font-bold transition hover:-translate-y-0.5 no-underline"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
              boxShadow: '0 6px 20px rgba(16,185,129,0.3)',
            }}
          >
            {t('landing.startForFree')} <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 bg-white/75 backdrop-blur-sm border-[1.5px] px-5 py-3.5 rounded-xl text-sm font-semibold transition hover:bg-white no-underline"
            style={{
              color: '#059669',
              borderColor: 'rgba(16,185,129,0.25)',
            }}
          >
            {t('landing.viewPricing')}
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <>
      <Hero />
      <StatsBand />
      <SubjectsGrid />
      <HowItWorks />
      <Features />
      <CTA />
    </>
  );
}
