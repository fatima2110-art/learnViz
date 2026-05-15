import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getSubjectById } from '@/lib/queries/subjects';
import { useChaptersBySubject } from '@/hooks/useChapters';
import { useProgress } from '@/hooks/useProgress';
import { getTopicIdsByChapters } from '@/lib/queries/progress';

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

function SubjectViewInner({ subject }) {
  const navigate = useNavigate();
  const { chapters, loading } = useChaptersBySubject(subject.id);
  const { progressMap } = useProgress();
  const s = getStyle(subject.name);

  const totalChapters = chapters?.length ?? 0;

  const [topicsByChapter, setTopicsByChapter] = useState({});

  useEffect(() => {
    if (!chapters.length) return;
    const chapterIds = chapters.map((c) => c.id);
    getTopicIdsByChapters(chapterIds).then(({ data }) => {
      const map = {};
      (data ?? []).forEach((t) => {
        if (!map[t.chapter_id]) map[t.chapter_id] = [];
        map[t.chapter_id].push(t.id);
      });
      setTopicsByChapter(map);
    });
  }, [chapters]);

  const watchedByChapter = useMemo(() => {
    const result = {};
    Object.entries(topicsByChapter).forEach(([chapterId, topicIds]) => {
      result[chapterId] = topicIds.filter((id) => progressMap[id]?.watched).length;
    });
    return result;
  }, [topicsByChapter, progressMap]);

  const totalTopics = useMemo(
    () => Object.values(topicsByChapter).reduce((sum, arr) => sum + arr.length, 0),
    [topicsByChapter],
  );
  const completedCount = useMemo(
    () => Object.values(watchedByChapter).reduce((sum, n) => sum + n, 0),
    [watchedByChapter],
  );
  const overallPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  return (
    <div>
      <div
        style={{
          background: s.bg,
          border: `1.5px solid ${s.border}`,
          borderRadius: '20px',
          padding: '24px 28px',
          marginBottom: '20px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '20px',
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: '90px',
            opacity: 0.12,
            lineHeight: 1,
          }}
        >
          {s.emoji}
        </div>
        <div
          style={{
            fontSize: '12px',
            color: s.accent,
            marginBottom: '6px',
            fontWeight: '600',
          }}
        >
          Class {subject.class_level ?? 9} · Punjab Board
        </div>
        <h1
          style={{
            fontSize: '26px',
            fontWeight: '700',
            color: s.text,
            marginBottom: '6px',
          }}
        >
          {subject.name}
        </h1>
        <div style={{ fontSize: '13px', color: '#9CA3AF' }}>
          {totalChapters} chapters · {totalTopics} topics
        </div>
      </div>

      {totalTopics > 0 && (
        <div
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '14px',
            padding: '14px 18px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: '13px',
                fontWeight: '600',
                color: s.text,
                marginBottom: '8px',
              }}
            >
              {completedCount} of {totalTopics} topics completed
            </div>
            <div
              style={{
                height: '8px',
                background: 'rgba(0,0,0,0.07)',
                borderRadius: '999px',
              }}
            >
              <div
                style={{
                  height: '100%',
                  borderRadius: '999px',
                  background: s.bar,
                  width: `${overallPct}%`,
                }}
              />
            </div>
          </div>
          <div style={{ fontSize: '26px', fontWeight: '800', color: s.accent }}>
            {overallPct}%
          </div>
        </div>
      )}

      <h2
        style={{
          fontSize: '15px',
          fontWeight: '700',
          color: '#2D2B55',
          marginBottom: '12px',
        }}
      >
        Chapters
      </h2>

      {loading ? (
        <div style={{ color: '#9CA3AF', fontSize: '14px' }}>Loading chapters…</div>
      ) : (
        chapters.map((ch, i) => {
          const total = topicsByChapter[ch.id]?.length ?? 0;
          const watched = watchedByChapter[ch.id] ?? 0;
          const chPct = total > 0 ? Math.round((watched / total) * 100) : 0;
          return (
            <div
              key={ch.id}
              className="edu-card"
              onClick={() => navigate(`/chapter/${ch.id}`)}
              style={{
                background: 'white',
                border: '1.5px solid #EDEDF5',
                borderRadius: '16px',
                padding: '16px 20px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                marginBottom: '10px',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: s.bg,
                  color: s.text,
                  fontSize: '15px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  border: `1.5px solid ${s.border}`,
                }}
              >
                {String(ch.order_index ?? i + 1).padStart(2, '0')}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#1A1A2E',
                    marginBottom: '2px',
                  }}
                >
                  {ch.title}
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: '#9CA3AF',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <span>{total} topics</span>
                  {watched > 0 && (
                    <span style={{ color: '#3A9E6E' }}>✓ {watched} done</span>
                  )}
                </div>
                <div
                  style={{
                    height: '4px',
                    background: 'rgba(0,0,0,0.07)',
                    borderRadius: '999px',
                    marginTop: '8px',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      borderRadius: '999px',
                      background: s.bar,
                      width: `${chPct}%`,
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: '4px',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: chPct === 100 ? '#3A9E6E' : s.accent,
                  }}
                >
                  {chPct === 100 ? '✅' : `${chPct}%`}
                </div>
                {ch.title_ur && (
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#9CA3AF',
                      textAlign: 'right',
                    }}
                  >
                    {ch.title_ur}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default function SubjectView() {
  const { id } = useParams();
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return undefined;
    let cancelled = false;
    setLoading(true);
    getSubjectById(id).then(({ data }) => {
      if (cancelled) return;
      setSubject(data);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return <div style={{ color: '#9CA3AF', fontSize: '14px' }}>Loading…</div>;
  }
  if (!subject) {
    return (
      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          padding: '32px',
          textAlign: 'center',
        }}
      >
        <h2
          style={{
            fontSize: '18px',
            fontWeight: '700',
            color: '#2D2B55',
            marginBottom: '8px',
          }}
        >
          Subject not found
        </h2>
        <Link
          to="/dashboard"
          style={{ color: '#7B5EA7', fontSize: '14px', fontWeight: '600' }}
        >
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  return <SubjectViewInner subject={subject} />;
}
