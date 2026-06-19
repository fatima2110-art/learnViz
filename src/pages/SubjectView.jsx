import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FlaskConical, Atom, Leaf, Triangle, Library, CheckCircle2, Check, ArrowLeft } from 'lucide-react';
import { getSubjectById } from '@/lib/queries/subjects';
import { useChaptersBySubject } from '@/hooks/useChapters';
import { useProgress } from '@/hooks/useProgress';
import { getTopicIdsByChapters } from '@/lib/queries/progress';
import { useLanguage } from '@/i18n/LanguageProvider';

const SUBJECT_STYLE = {
  chemistry:   { bg:'#E8DAFF', border:'#C4AFFF', text:'#5B3FA0', badgeBg:'#C4AFFF', badgeText:'#5B3FA0', bar:'linear-gradient(90deg,#A78BFA,#C4B5FD)', accent:'#7B5EA7', Icon: FlaskConical },
  physics:     { bg:'#FFE4D8', border:'#FFBB99', text:'#A04030', badgeBg:'#FFBB99', badgeText:'#A04030', bar:'linear-gradient(90deg,#FCA5A5,#F87171)', accent:'#C06080', Icon: Atom },
  biology:     { bg:'#D4FFEC', border:'#88DDAF', text:'#276649', badgeBg:'#88DDAF', badgeText:'#276649', bar:'linear-gradient(90deg,#6EE7B7,#34D399)', accent:'#3A9E6E', Icon: Leaf },
  mathematics: { bg:'#D4E8FF', border:'#99CAFF', text:'#2A5A8A', badgeBg:'#99CAFF', badgeText:'#2A5A8A', bar:'linear-gradient(90deg,#93C5FD,#60A5FA)', accent:'#4A90C4', Icon: Triangle },
};

function getStyle(name = '') {
  const k = name.toLowerCase();
  if (k.includes('chem')) return SUBJECT_STYLE.chemistry;
  if (k.includes('phys')) return SUBJECT_STYLE.physics;
  if (k.includes('bio'))  return SUBJECT_STYLE.biology;
  if (k.includes('math')) return SUBJECT_STYLE.mathematics;
  return { bg:'#F5F5F5', border:'#E0E0E0', text:'#555', badgeBg:'#E0E0E0', badgeText:'#555', bar:'#999', accent:'#666', Icon: Library };
}

function SubjectViewInner({ subject }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { chapters, loading } = useChaptersBySubject(subject.id);
  const { progressMap } = useProgress();
  const s = getStyle(subject.name);
  const SubjectIcon = s.Icon;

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

  function handleBack() {
    // Prefer real history; fall back to the dashboard if landed here directly.
    if (window.history.length > 1) navigate(-1);
    else navigate('/dashboard');
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleBack}
        className="edu-card"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '10px',
          padding: '7px 13px 7px 10px',
          marginBottom: '16px',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: 700,
          color: s.text,
        }}
      >
        <ArrowLeft size={16} strokeWidth={2.2} />
        {t('subjectView.back')}
      </button>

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
        <SubjectIcon
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '20px',
            top: '50%',
            transform: 'translateY(-50%)',
            opacity: 0.12,
            color: s.text,
          }}
          size={90}
          strokeWidth={1.4}
        />
        <div
          style={{
            fontSize: '12px',
            color: s.accent,
            marginBottom: '6px',
            fontWeight: 700,
          }}
        >
          {t('subjectView.classBoard', { n: subject.class_level ?? 9 })}
        </div>
        <h1
          style={{
            fontSize: '26px',
            fontWeight: 800,
            color: s.text,
            marginBottom: '6px',
          }}
        >
          {subject.name}
        </h1>
        <div style={{ fontSize: '13px', color: '#9CA3AF' }}>
          {t('subjectView.chaptersAndTopics', { c: totalChapters, t: totalTopics })}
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
                fontWeight: 700,
                color: s.text,
                marginBottom: '8px',
              }}
            >
              {t('subjectView.topicsCompletedOf', { w: completedCount, t: totalTopics })}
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
          fontWeight: 700,
          color: '#2D2B55',
          marginBottom: '12px',
        }}
      >
        {t('subjectView.chapters')}
      </h2>

      {loading ? (
        <div style={{ color: '#9CA3AF', fontSize: '14px' }}>{t('subjectView.loadingChapters')}</div>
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
                    fontSize: '15px',
                    fontWeight: 700,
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
                  <span>{t('subjectView.topicsCount', { n: total })}</span>
                  {watched > 0 && (
                    <span style={{ color: '#3A9E6E', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <Check size={11} strokeWidth={3} /> {t('subjectView.doneCount', { n: watched })}
                    </span>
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
                    fontWeight: 700,
                    color: chPct === 100 ? '#3A9E6E' : s.accent,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {chPct === 100 ? <CheckCircle2 size={18} color="#3A9E6E" /> : `${chPct}%`}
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
  const { t } = useLanguage();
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
    return <div style={{ color: '#9CA3AF', fontSize: '14px' }}>{t('subjectView.loading')}</div>;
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
            fontWeight: 700,
            color: '#2D2B55',
            marginBottom: '8px',
          }}
        >
          {t('subjectView.notFound')}
        </h2>
        <Link
          to="/dashboard"
          style={{ color: '#7B5EA7', fontSize: '14px', fontWeight: 700 }}
        >
          {t('subjectView.backDashboard')}
        </Link>
      </div>
    );
  }

  return <SubjectViewInner subject={subject} />;
}
