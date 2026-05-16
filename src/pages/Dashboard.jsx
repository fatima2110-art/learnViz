import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSubjects } from '@/hooks/useSubjects';
import { useProgress } from '@/hooks/useProgress';
import { getChaptersBySubjects } from '@/lib/queries/chapters';
import { getTopicIdsByChapters } from '@/lib/queries/progress';

const HIDDEN = ['english', 'computer science', 'cs', 'urdu'];

const SUBJECT_STYLE = {
  chemistry:   { bg:'#F5F0FF', border:'#DDD0FF', text:'#5B3FA0', badgeBg:'#DDD0FF', badgeText:'#5B3FA0', bar:'linear-gradient(90deg,#A78BFA,#C4B5FD)', accent:'#7B5EA7', emoji:'⚗️', desc:'Atoms, bonds & reactions' },
  physics:     { bg:'#FFF5F0', border:'#FFD8C8', text:'#A04030', badgeBg:'#FFD8C8', badgeText:'#A04030', bar:'linear-gradient(90deg,#FCA5A5,#F87171)', accent:'#C06080', emoji:'⚛️', desc:'Motion, forces & energy' },
  biology:     { bg:'#E8F8F0', border:'#B8EDCF', text:'#276649', badgeBg:'#B8EDCF', badgeText:'#276649', bar:'linear-gradient(90deg,#6EE7B7,#34D399)', accent:'#3A9E6E', emoji:'🌿', desc:'Cells, tissues & life' },
  mathematics: { bg:'#F0F8FF', border:'#C0DCFF', text:'#2A5A8A', badgeBg:'#C0DCFF', badgeText:'#2A5A8A', bar:'linear-gradient(90deg,#93C5FD,#60A5FA)', accent:'#4A90C4', emoji:'📐', desc:'Algebra & geometry' },
};

function getStyle(name = '') {
  const k = name.toLowerCase();
  if (k.includes('chem')) return SUBJECT_STYLE.chemistry;
  if (k.includes('phys')) return SUBJECT_STYLE.physics;
  if (k.includes('bio'))  return SUBJECT_STYLE.biology;
  if (k.includes('math')) return SUBJECT_STYLE.mathematics;
  return { bg:'#F5F5F5', border:'#E0E0E0', text:'#555', badgeBg:'#E0E0E0', badgeText:'#555', bar:'#999', accent:'#666', emoji:'📚', desc:'' };
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export default function Dashboard() {
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);
  const classLevel = useAuthStore((s) => s.profile?.class_level ?? null);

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
        const topicMeta = (topicRows ?? []).map((t) => ({
          id: t.id,
          subjectId: chapterToSubject[t.chapter_id],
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

  const firstName = profile?.full_name?.split(' ')[0] || 'Student';

  const stats = [
    { icon: '🎬', label: 'Topics Watched', value: watchedCount ?? 0, bg: '#F0EDFF', border: '#D8D0FF', color: '#7B5EA7' },
    { icon: '⏱️', label: 'Time Spent',     value: '0h',              bg: '#FFF5F0', border: '#FFD8C8', color: '#C06080' },
    { icon: '🔥', label: 'Day Streak',     value: '0',               bg: '#E8F8F0', border: '#B8EDCF', color: '#3A9E6E' },
    { icon: '✅', label: 'Completion',     value: `${pct ?? 0}%`,    bg: '#F0F8FF', border: '#C0DCFF', color: '#4A90C4' },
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
          <Shield size={15} /> Admin Panel
        </Link>
      )}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#2D2B55', lineHeight: 1.2 }}>
          Good {getGreeting()}, {firstName}! 👋
        </h1>
        <p style={{ color: '#8B89A8', fontSize: '14px', marginTop: '4px', fontWeight: 500 }}>
          Ready to explore science today?
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '14px',
          marginBottom: '32px',
        }}
      >
        {stats.map((s) => (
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
            <div style={{ fontSize: '26px' }}>{s.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: '#6B7280', fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#2D2B55' }}>Your Subjects</h2>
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
            Class {classLevel}
          </span>
        )}
      </div>

      {loading && visibleSubjects.length === 0 ? (
        <div style={{ color: '#9CA3AF', fontSize: '14px' }}>Loading subjects…</div>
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
            const subjectPct = Math.round(progressMapForCards?.[subject.id] ?? 0);
            const stats = bySubject[subject.id];
            const chapterCount = stats?.chapterCount ?? 0;
            const topicCount = stats?.total ?? 0;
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
                  <span style={{ fontSize: '32px' }}>{s.emoji}</span>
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
                    {chapterCount} chapters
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
                  {s.desc}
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
                    }}
                  >
                    📚 {topicCount} topics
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
                      }}
                    >
                      🎬 {animCount}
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
                  {subjectPct}% complete
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
