import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  Hand,
  Film,
  Timer,
  Flame,
  CheckCircle2,
  FlaskConical,
  Atom,
  Leaf,
  Triangle,
  BookOpen,
  Library,
  KeyRound,
  Copy,
  Check,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { useSubjects } from '@/hooks/useSubjects';
import { useProgress } from '@/hooks/useProgress';
import { getChaptersBySubjects } from '@/lib/queries/chapters';
import { getTopicIdsByChapters } from '@/lib/queries/progress';
import { useLanguage } from '@/i18n/LanguageProvider';

const HIDDEN = ['english', 'computer science', 'cs', 'urdu'];

const SUBJECT_STYLE = {
  chemistry:   { bg:'#E8DAFF', border:'#C4AFFF', text:'#5B3FA0', badgeBg:'#C4AFFF', badgeText:'#5B3FA0', bar:'linear-gradient(90deg,#A78BFA,#C4B5FD)', accent:'#7B5EA7', Icon: FlaskConical, descKey:'dashboard.descChemistry' },
  physics:     { bg:'#FFE4D8', border:'#FFBB99', text:'#A04030', badgeBg:'#FFBB99', badgeText:'#A04030', bar:'linear-gradient(90deg,#FCA5A5,#F87171)', accent:'#C06080', Icon: Atom, descKey:'dashboard.descPhysics' },
  biology:     { bg:'#D4FFEC', border:'#88DDAF', text:'#276649', badgeBg:'#88DDAF', badgeText:'#276649', bar:'linear-gradient(90deg,#6EE7B7,#34D399)', accent:'#3A9E6E', Icon: Leaf, descKey:'dashboard.descBiology' },
  mathematics: { bg:'#D4E8FF', border:'#99CAFF', text:'#2A5A8A', badgeBg:'#99CAFF', badgeText:'#2A5A8A', bar:'linear-gradient(90deg,#93C5FD,#60A5FA)', accent:'#4A90C4', Icon: Triangle, descKey:'dashboard.descMath' },
};

function getStyle(name = '') {
  const k = name.toLowerCase();
  if (k.includes('chem')) return SUBJECT_STYLE.chemistry;
  if (k.includes('phys')) return SUBJECT_STYLE.physics;
  if (k.includes('bio'))  return SUBJECT_STYLE.biology;
  if (k.includes('math')) return SUBJECT_STYLE.mathematics;
  return { bg:'#F5F5F5', border:'#E0E0E0', text:'#555', badgeBg:'#E0E0E0', badgeText:'#555', bar:'#999', accent:'#666', Icon: Library, descKey:null };
}

function getGreetingKey() {
  const h = new Date().getHours();
  if (h < 12) return 'dashboard.goodMorning';
  if (h < 17) return 'dashboard.goodAfternoon';
  return 'dashboard.goodEvening';
}

export default function Dashboard() {
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);
  const classLevel = useAuthStore((s) => s.profile?.class_level ?? null);
  const { t } = useLanguage();

  // Secret key — the dashboard is the only place an approved student receives
  // it. Readable under the student_read_own_key RLS policy (student_user_id =
  // auth.uid()). Stored raw 16 chars; formatted to XXXX-XXXX-XXXX-XXXX below.
  const [secretKey, setSecretKey] = useState(null);
  const [keyLoading, setKeyLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const uid = profile?.id;
    if (!uid) { setKeyLoading(false); return undefined; }
    let cancelled = false;
    setKeyLoading(true);
    supabase
      .from('secret_keys')
      .select('key')
      .eq('student_user_id', uid)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setSecretKey(data?.key ?? null);
        setKeyLoading(false);
      });
    return () => { cancelled = true; };
  }, [profile?.id]);

  const formattedKey = secretKey
    ? secretKey.replace(/(.{4})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4')
    : null;

  function copyKey() {
    if (!formattedKey) return;
    navigator.clipboard?.writeText(formattedKey)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  }

  const { subjects, loading: subjectsLoading } = useSubjects();
  const { progressMap, loading: progressLoading } = useProgress();

  const [topology, setTopology] = useState(null);
  const [topologyLoading, setTopologyLoading] = useState(true);

  useEffect(() => {
    if (!subjects.length) {
      setTopologyLoading(false);
      return;
    }
    let cancelled = false;
    setTopologyLoading(true);

    const subjectIds = subjects.map((s) => s.id);
    getChaptersBySubjects(subjectIds).then(({ data: chapters }) => {
      if (cancelled) return;
      if (!chapters?.length) {
        setTopology({ topicMeta: [], chaptersBySubject: {} });
        setTopologyLoading(false);
        return;
      }

      const chaptersBySubject = {};
      chapters.forEach((c) => {
        chaptersBySubject[c.subject_id] = (chaptersBySubject[c.subject_id] ?? 0) + 1;
      });

      const chapterIds = chapters.map((c) => c.id);
      const chapterToSubject = {};
      chapters.forEach((c) => { chapterToSubject[c.id] = c.subject_id; });

      getTopicIdsByChapters(chapterIds).then(({ data: topicRows }) => {
        if (cancelled) return;
        const topicMeta = (topicRows ?? []).map((row) => ({
          id: row.id,
          subjectId: chapterToSubject[row.chapter_id],
        }));
        setTopology({ topicMeta, chaptersBySubject });
        setTopologyLoading(false);
      });
    });

    return () => { cancelled = true; };
  }, [subjects]);

  const bySubject = useMemo(() => {
    if (!topology) return {};
    const result = {};
    subjects.forEach((s) => {
      result[s.id] = {
        total: 0,
        watched: 0,
        chapterCount: topology.chaptersBySubject[s.id] ?? 0,
      };
    });
    topology.topicMeta.forEach(({ id, subjectId }) => {
      if (!result[subjectId]) return;
      result[subjectId].total++;
      if (progressMap[id]?.watched) result[subjectId].watched++;
    });
    return result;
  }, [topology, progressMap, subjects]);

  const watchedCount = useMemo(
    () => Object.values(progressMap).filter((r) => r.watched).length,
    [progressMap],
  );

  const totalTopics = topology?.topicMeta.length ?? 0;
  const pct = totalTopics > 0 ? Math.round((watchedCount / totalTopics) * 100) : 0;

  const visibleSubjects = (subjects ?? []).filter(
    (s) => !HIDDEN.includes(s.name.toLowerCase()),
  );

  const progressMapForCards = useMemo(() => {
    const m = {};
    Object.entries(bySubject).forEach(([id, st]) => {
      m[id] = st.total > 0 ? (st.watched / st.total) * 100 : 0;
    });
    return m;
  }, [bySubject]);

  const firstName = profile?.full_name?.split(' ')[0] || t('nav.student');

  const stats = [
    { Icon: Film,         label: t('dashboard.topicsWatched'), value: watchedCount ?? 0, bg: '#E8DAFF', border: '#C4AFFF', color: '#7B5EA7' },
    { Icon: Timer,        label: t('dashboard.timeSpent'),     value: '0h',              bg: '#FFE4D8', border: '#FFBB99', color: '#C06080' },
    { Icon: Flame,        label: t('dashboard.dayStreak'),     value: '0',               bg: '#D4FFEC', border: '#88DDAF', color: '#3A9E6E' },
    { Icon: CheckCircle2, label: t('dashboard.completion'),    value: `${pct ?? 0}%`,    bg: '#D4E8FF', border: '#99CAFF', color: '#4A90C4' },
  ];

  const loading = subjectsLoading || progressLoading || topologyLoading;

  return (
    <div>
      {profile?.role === 'admin' && (
        <Link
          to="/admin"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#1E293B',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 600,
            textDecoration: 'none',
            position: 'fixed',
            top: '16px',
            right: '16px',
            zIndex: 50,
            boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
          }}
        >
          <Shield size={15} /> {t('dashboard.adminPanel')}
        </Link>
      )}
      <div style={{ marginBottom: '28px' }}>
        <h1
          style={{
            fontSize: '24px',
            fontWeight: 800,
            color: '#2D2B55',
            lineHeight: 1.2,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          {t(getGreetingKey())}, {firstName}!
          <Hand className="inline-block" size={22} color="#F59E0B" />
        </h1>
        <p style={{ color: '#8B89A8', fontSize: '14px', marginTop: '4px', fontWeight: 500 }}>
          {t('dashboard.readyToExplore')}
        </p>
      </div>

      {/* Secret key — prominent, copy-able. Only place the student receives it. */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F3EEFF, #FFFFFF)',
          border: '1.5px solid #C4AFFF',
          borderRadius: '18px',
          padding: '18px 20px',
          marginBottom: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <KeyRound size={18} color="#5B3FA0" strokeWidth={2.2} />
          <span style={{ fontSize: '14px', fontWeight: 800, color: '#5B3FA0' }}>Your Secret Key</span>
        </div>

        {keyLoading ? (
          <div style={{ fontSize: '13px', color: '#9CA3AF', fontWeight: 500 }}>Loading…</div>
        ) : secretKey ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <code
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '22px',
                  fontWeight: 700,
                  letterSpacing: '2px',
                  color: '#2D2B55',
                  background: 'white',
                  border: '1.5px solid #E0D6FF',
                  borderRadius: '12px',
                  padding: '10px 16px',
                }}
              >
                {formattedKey}
              </code>
              <button
                type="button"
                onClick={copyKey}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: copied ? '#3A9E6E' : '#7B5EA7',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {copied ? <><Check size={15} /> Copied!</> : <><Copy size={15} /> Copy</>}
              </button>
            </div>
            <p style={{ fontSize: '12px', color: '#8B89A8', marginTop: '10px', fontWeight: 500 }}>
              Sign in any time using your email &amp; password, or this secret key, at the VisioLab login.
            </p>
          </>
        ) : (
          <p style={{ fontSize: '13px', color: '#9CA3AF', fontWeight: 500 }}>
            Your secret key will appear here once your account is approved.
          </p>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '14px',
          marginBottom: '32px',
        }}
      >
        {stats.map((s) => {
          const Icon = s.Icon;
          return (
            <div
              key={s.label}
              style={{
                background: s.bg,
                border: `1.5px solid ${s.border}`,
                borderRadius: '16px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <Icon size={26} color={s.color} strokeWidth={2} />
              <div style={{ fontSize: '22px', fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: '#6B7280', fontWeight: 600 }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#2D2B55' }}>{t('dashboard.yourSubjects')}</h2>
        {classLevel && (
          <span
            style={{
              background: '#F0EDFF',
              color: '#7B5EA7',
              fontSize: '11px',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '999px',
            }}
          >
            {t('dashboard.classLevel', { n: classLevel })}
          </span>
        )}
      </div>

      {loading && visibleSubjects.length === 0 ? (
        <div style={{ color: '#9CA3AF', fontSize: '14px' }}>{t('dashboard.loadingSubjects')}</div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
          }}
        >
          {visibleSubjects.map((subject) => {
            const s = getStyle(subject.name);
            const SubjectIcon = s.Icon;
            const subjectPct = Math.round(progressMapForCards?.[subject.id] ?? 0);
            const stat = bySubject[subject.id];
            const chapterCount = stat?.chapterCount ?? 0;
            const topicCount = stat?.total ?? 0;
            const animCount = subject.animation_count ?? 0;
            return (
              <div
                key={subject.id}
                className="edu-card"
                onClick={() => navigate(`/subject/${subject.id}`)}
                style={{
                  background: s.bg,
                  border: `1.5px solid ${s.border}`,
                  borderRadius: '18px',
                  padding: '16px',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px',
                  }}
                >
                  <SubjectIcon size={32} color={s.accent} strokeWidth={1.8} />
                  <span
                    style={{
                      background: s.badgeBg,
                      color: s.badgeText,
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                    }}
                  >
                    {t('dashboard.chapters', { n: chapterCount })}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    color: s.text,
                    marginBottom: '3px',
                  }}
                >
                  {subject.name}
                </div>
                <div style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '10px' }}>
                  {s.descKey ? t(s.descKey) : ''}
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    marginBottom: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    style={{
                      background: 'white',
                      color: s.text,
                      border: `1px solid ${s.border}`,
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <BookOpen size={11} /> {t('dashboard.topics', { n: topicCount })}
                  </span>
                  {animCount > 0 && (
                    <span
                      style={{
                        background: '#EDFFF5',
                        color: '#276649',
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: '999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Film size={11} /> {animCount}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    height: '5px',
                    background: 'rgba(0,0,0,0.07)',
                    borderRadius: '999px',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      borderRadius: '999px',
                      background: s.bar,
                      width: `${subjectPct}%`,
                      minWidth: subjectPct > 0 ? '5px' : '0',
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: s.accent,
                    marginTop: '6px',
                    textAlign: 'right',
                  }}
                >
                  {t('dashboard.percentComplete', { p: subjectPct })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
