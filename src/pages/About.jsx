import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Sparkles,
  Atom as AtomIcon,
  Target,
  Eye,
  GraduationCap,
  Users,
  ArrowRight,
  BookOpen,
  Briefcase,
} from 'lucide-react';
import HeroSceneFallback from '@/components/landing/HeroSceneFallback';
import { Logo } from '@/components/Logo';

/* ────────────────────────────────────────────────────────────
 * Shared motion presets — match landing page so the visual
 * vocabulary stays consistent across the marketing surface.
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
 * Section helpers
 * ──────────────────────────────────────────────────────────── */

function SectionEyebrow({ children, className = '' }) {
  return (
    <motion.span
      variants={itemVariants}
      className={`inline-block bg-brand-100 text-brand-700 text-[11px] font-bold uppercase tracking-[0.14em] px-4 py-1.5 rounded-full ${className}`}
    >
      {children}
    </motion.span>
  );
}

function SectionH2({ children, className = '' }) {
  return (
    <motion.h2
      variants={itemVariants}
      className={`font-sora text-[clamp(28px,5vw,40px)] font-black tracking-[-0.04em] text-brand-900 leading-[1.1] ${className}`}
    >
      {children}
    </motion.h2>
  );
}

/* ────────────────────────────────────────────────────────────
 * 1. Hero
 * ──────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <section
      className="relative overflow-hidden py-24 px-6"
      style={{
        background: 'linear-gradient(135deg, #EDE6FF 0%, #E6EEFF 50%, #DFFAF2 100%)',
      }}
    >
      {/* Background blobs */}
      <motion.div
        aria-hidden="true"
        className="absolute top-[-100px] left-[-80px] w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(167,139,250,0.22) 0%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-[-80px] right-[-80px] w-[380px] h-[380px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(110,231,183,0.18) 0%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
          repeatType: 'reverse',
        }}
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="relative z-10 text-center max-w-[760px] mx-auto"
      >
        <motion.div variants={itemVariants}>
          <Logo variant="full" size="xl" className="mx-auto mb-8" />
        </motion.div>
        <SectionEyebrow className="mb-4">About the project</SectionEyebrow>
        <motion.h1
          variants={itemVariants}
          className="font-sora font-black tracking-[-0.04em] leading-[1.05] text-brand-900"
          style={{ fontSize: 'clamp(36px, 6vw, 60px)' }}
        >
          We're teaching Pakistan to{' '}
          <span className="bg-gradient-to-br from-brand-600 via-brand-400 to-brand-300 bg-clip-text text-transparent">
            see science.
          </span>
        </motion.h1>
        <motion.p
          variants={itemVariants}
          className="text-[16px] text-gray-600 leading-[1.7] max-w-[600px] mx-auto mt-6"
        >
          VisioLab is Pakistan's first animated science learning platform — where
          every formula, every reaction, and every concept has its own animation.
          We want Class 9–12 students to stop memorizing facts they don't
          understand and start seeing the science behind them.
        </motion.p>
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * 2. Mission card — floating 3D centerpiece
 * ──────────────────────────────────────────────────────────── */

function MissionCard() {
  return (
    <section className="px-6 bg-white relative z-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="max-w-[900px] mx-auto -mt-12"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{
            rotateX: -3,
            rotateY: 3,
            scale: 1.01,
            transition: { type: 'spring', stiffness: 200, damping: 20 },
          }}
          style={{
            transformStyle: 'preserve-3d',
            perspective: 1200,
            boxShadow: '0 30px 80px rgba(123,94,167,0.15)',
          }}
          className="p-10 md:p-12 rounded-[32px] bg-white border border-brand-200/40"
        >
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="w-[220px] h-[220px] flex-shrink-0">
              <HeroSceneFallback />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="text-[11px] tracking-[0.18em] uppercase font-bold text-brand-600 mb-3">
                Our mission
              </div>
              <h2 className="font-sora text-[28px] font-black tracking-[-0.03em] text-brand-900 mb-4 leading-tight">
                Replace cramming with understanding.
              </h2>
              <p className="text-[15px] text-gray-600 leading-[1.8]">
                In most Pakistani classrooms, Grade 9 and 10 students rarely get to
                perform real lab experiments. They memorize reactions, formulas,
                and biological cycles without ever seeing them happen. VisioLab
                brings every PTB topic to life with an animation, so genuine
                understanding comes first and recall takes care of itself.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * 3. Stats — floating 3D tiles
 * ──────────────────────────────────────────────────────────── */

const STATS = [
  { Icon: Sparkles, accent: '#7B5EA7', iconBg: '#F0EDFF', num: '150+', label: 'Animated topics' },
  { Icon: BookOpen, accent: '#A04030', iconBg: '#FFF5F0', num: '13',   label: 'Chemistry chapters' },
  { Icon: AtomIcon, accent: '#3A9E6E', iconBg: '#E8F8F0', num: '9',    label: 'Physics chapters' },
  { Icon: Target,   accent: '#4A90C4', iconBg: '#E8F2FF', num: '100%', label: 'PTB aligned' },
];

function StatTile({ Icon, accent, iconBg, num, label }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{
        y: -8,
        rotateY: 6,
        scale: 1.03,
        transition: { type: 'spring', stiffness: 280, damping: 18 },
      }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="p-7 rounded-[20px] bg-white border border-brand-200/30 relative overflow-hidden cursor-default"
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ background: iconBg }}
      >
        <Icon className="w-5 h-5" style={{ color: accent }} strokeWidth={1.8} />
      </div>
      <motion.div
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="font-sora text-[44px] font-black tracking-[-0.04em] mt-4"
        style={{ color: accent }}
      >
        {num}
      </motion.div>
      <div className="text-[12px] uppercase tracking-[0.1em] text-gray-500 mt-1 font-medium">
        {label}
      </div>
    </motion.div>
  );
}

function Stats() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section ref={ref} className="py-24 px-6 bg-[#FAFBFF]">
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="text-center mb-14"
      >
        <SectionEyebrow className="mb-4">By the numbers</SectionEyebrow>
        <SectionH2>Built at scale, for every classroom.</SectionH2>
      </motion.div>

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[1000px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-5"
        style={{
          // Subtle resting shadow on the tile row keeps the tiles grounded.
          // Individual tiles add their own hover-state visuals.
          filter: 'drop-shadow(0 8px 24px rgba(123,94,167,0.05))',
        }}
      >
        {STATS.map((s) => (
          <StatTile key={s.label} {...s} />
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * 4. Values — three tilted cards with big background numbers
 * ──────────────────────────────────────────────────────────── */

const VALUES = [
  {
    num: '01',
    Icon: Eye,
    accent: '#7B5EA7',
    iconBg: '#F0EDFF',
    title: "Show, don't tell.",
    desc:
      "Every concept begins with an animation. Text is just the summary — the animation is the actual teacher.",
  },
  {
    num: '02',
    Icon: GraduationCap,
    accent: '#3A9E6E',
    iconBg: '#E8F8F0',
    title: 'PTB-first.',
    desc:
      'Every topic mirrors the Punjab Textbook Board curriculum line-by-line. No filler, no missing chapters, no surprises.',
  },
  {
    num: '03',
    Icon: Users,
    accent: '#A04030',
    iconBg: '#FFF5F0',
    title: 'Student-friendly clarity.',
    desc:
      'Plain English explanations, clean visuals, and an interface built for how Pakistani students actually study.',
  },
];

function ValueCard({ num, Icon, accent, iconBg, title, desc }) {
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
      className="relative p-10 rounded-[28px] bg-white border border-brand-200/30 overflow-hidden cursor-default shadow-[0_4px_24px_rgba(123,94,167,0.05)] hover:shadow-[0_24px_60px_rgba(123,94,167,0.18)] transition-shadow duration-300"
    >
      <span
        aria-hidden="true"
        className="absolute font-sora text-[180px] font-black text-brand-100/40 -top-8 -right-4 pointer-events-none select-none leading-none"
      >
        {num}
      </span>

      <div className="relative z-10">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
          style={{ background: iconBg }}
        >
          <Icon className="w-5 h-5" style={{ color: accent }} strokeWidth={1.8} />
        </div>
        <h3 className="font-sora text-[22px] font-black text-brand-900 mb-3 tracking-[-0.02em]">
          {title}
        </h3>
        <p className="text-[14px] text-gray-500 leading-[1.7]">{desc}</p>
      </div>
    </motion.div>
  );
}

function Values() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section ref={ref} className="py-24 px-6 bg-white">
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="text-center mb-14"
      >
        <SectionEyebrow className="mb-4">Our values</SectionEyebrow>
        <SectionH2>Three things we won't compromise on.</SectionH2>
      </motion.div>
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-7"
      >
        {VALUES.map((v) => (
          <ValueCard key={v.num} {...v} />
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * 5. Mentors & Collaborators — premium tilted cards
 * ──────────────────────────────────────────────────────────── */

const MENTORS = [
  {
    initials: 'MZ',
    name: 'Dr. Muhammad Zeeshan Asaf',
    role: 'Mentor',
    credentials: 'PhD Scholar',
    gradient: 'from-brand-500 via-brand-600 to-brand-800',
    pillBg: 'bg-brand-100',
    pillText: 'text-brand-700',
    Icon: GraduationCap,
    desc:
      "Academic mentor guiding the pedagogical foundation of VisioLab. Brings research-backed insight into how visual learning shapes long-term understanding in science education.",
  },
  {
    initials: 'MR',
    name: 'Muteeb Ramzan',
    role: 'Collaborator',
    credentials: 'Founder, Code Nexus',
    gradient: 'from-[#3A9E6E] via-[#1D9E75] to-[#0F6E56]',
    pillBg: 'bg-[#E8F8F0]',
    pillText: 'text-[#0F6E56]',
    Icon: Briefcase,
    desc:
      "Strategic collaborator and founder of Code Nexus, supporting VisioLab with engineering perspective, product mentorship, and a shared belief in building EdTech that matters for Pakistan.",
  },
];

function MentorCard({ initials, name, role, credentials, gradient, pillBg, pillText, Icon, desc }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{
        y: -8,
        rotateX: -4,
        rotateY: 5,
        scale: 1.025,
        transition: { type: 'spring', stiffness: 260, damping: 20 },
      }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="relative p-8 rounded-[28px] bg-white border border-brand-200/40 overflow-hidden cursor-default shadow-[0_10px_36px_rgba(123,94,167,0.10)] hover:shadow-[0_28px_70px_rgba(123,94,167,0.20)] transition-shadow duration-300"
    >
      <div
        aria-hidden="true"
        className="absolute top-[-30px] right-[-30px] w-[160px] h-[160px] rounded-full opacity-[0.10] pointer-events-none bg-brand-400"
      />

      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-5">
          <div
            className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0`}
          >
            <span className="font-sora font-black text-white text-[20px]">
              {initials}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <span
              className={`inline-block ${pillBg} ${pillText} text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full`}
            >
              {role}
            </span>
            <div className="font-sora text-[19px] font-black text-brand-900 mt-1.5 leading-tight">
              {name}
            </div>
          </div>
        </div>

        <div className="text-[13px] font-semibold text-brand-600 mb-3 flex items-center gap-1.5">
          <Icon className="w-4 h-4" strokeWidth={2} />
          {credentials}
        </div>

        <p className="text-[14px] text-gray-500 leading-[1.7]">{desc}</p>
      </div>
    </motion.div>
  );
}

function MentorsCollaborators() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section
      ref={ref}
      className="py-24 px-6 bg-gradient-to-b from-white to-[#FAFBFF]"
    >
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="text-center mb-14"
      >
        <SectionEyebrow className="mb-4">Mentors & Collaborators</SectionEyebrow>
        <SectionH2 className="mb-3">The people behind the vision.</SectionH2>
        <motion.p
          variants={itemVariants}
          className="text-[14px] text-gray-500 max-w-[520px] mx-auto leading-[1.7]"
        >
          Guidance and partnership from people who believe science education
          in Pakistan deserves better.
        </motion.p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[860px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-7"
      >
        {MENTORS.map((m) => (
          <MentorCard key={m.name} {...m} />
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * 6. Team — real members
 * ──────────────────────────────────────────────────────────── */

const TEAM = [
  {
    initials: 'TF',
    name: 'Tehreem Fatima',
    role: 'Founder & Full-Stack Engineer',
    tag: 'Product vision, architecture, animation engine',
    gradient: 'from-brand-500 to-brand-700',
  },
  {
    initials: 'MN',
    name: 'Maryam Nadeem',
    role: 'Frontend Engineer & UI Developer',
    tag: 'Interface design, React components, user experience',
    gradient: 'from-[#A04030] to-[#7A2010]',
  },
];

function TeamCard({ initials, name, role, tag, gradient }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{
        y: -6,
        rotateY: 4,
        scale: 1.04,
        transition: { type: 'spring', stiffness: 280, damping: 18 },
      }}
      style={{ transformStyle: 'preserve-3d', perspective: 1000 }}
      className="rounded-3xl bg-white p-7 text-center border border-brand-200/30 cursor-default shadow-[0_4px_18px_rgba(123,94,167,0.06)] hover:shadow-[0_18px_44px_rgba(123,94,167,0.15)] transition-shadow duration-300"
    >
      <div
        className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center`}
      >
        <span className="font-sora font-black text-2xl text-white">{initials}</span>
      </div>
      <div className="font-sora font-bold text-brand-900 text-[16px]">{name}</div>
      <div className="text-[12px] text-gray-500 mt-1">{role}</div>
      {tag && (
        <div className="text-[11px] text-gray-400 mt-1 leading-snug">
          {tag}
        </div>
      )}
    </motion.div>
  );
}

function Team() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <section
      ref={ref}
      className="py-24 px-6 bg-gradient-to-b from-[#FAFBFF] to-white"
    >
      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="text-center mb-14"
      >
        <SectionEyebrow className="mb-4">The team</SectionEyebrow>
        <SectionH2 className="mb-3">Built by students, for students.</SectionH2>
        <motion.p
          variants={itemVariants}
          className="text-[15px] text-gray-500 leading-[1.7] max-w-[520px] mx-auto"
        >
          A small team that's lived the rote-learning grind and decided to build the
          tool we wish we had in Class 9.
        </motion.p>
      </motion.div>

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="max-w-[680px] mx-auto grid grid-cols-1 sm:grid-cols-2 gap-7"
      >
        {TEAM.map((m) => (
          <TeamCard key={m.initials} {...m} />
        ))}
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * 7. CTA strip
 * ──────────────────────────────────────────────────────────── */

function CTA() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <section
      ref={ref}
      className="py-16 px-6 text-center relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #EDE6FF 0%, #E6EEFF 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="absolute top-[-60px] right-[-60px] w-[300px] h-[300px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(167,139,250,0.2) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        variants={containerVariants}
        className="relative z-10 max-w-[560px] mx-auto"
      >
        <motion.h2
          variants={itemVariants}
          className="font-sora text-[28px] font-black tracking-[-0.04em] text-brand-900 mb-2.5"
        >
          Ready to see science differently?
        </motion.h2>
        <motion.p variants={itemVariants} className="text-sm text-gray-500 mb-6">
          Learn through animation. Stop memorizing — start understanding.
        </motion.p>
        <motion.div
          variants={itemVariants}
          className="flex gap-3 justify-center flex-wrap"
        >
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-gradient-to-br from-brand-600 to-brand-500 text-white px-7 py-3.5 rounded-xl text-sm font-bold transition hover:-translate-y-0.5 no-underline"
            style={{ boxShadow: '0 6px 20px rgba(123,94,167,0.35)' }}
          >
            Start for free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/subjects"
            className="inline-flex items-center gap-2 bg-white/75 backdrop-blur-sm border-[1.5px] border-brand-400/40 text-brand-700 px-5 py-3.5 rounded-xl text-sm font-semibold transition hover:bg-white hover:border-brand-400/60 no-underline"
          >
            Explore subjects
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────── */

export default function About() {
  return (
    <>
      <Hero />
      <MissionCard />
      <Stats />
      <Values />
      <MentorsCollaborators />
      <Team />
      <CTA />
    </>
  );
}
