import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FlaskConical,
  Atom,
  Leaf,
  Triangle,
  Library,
  CheckCircle2,
  Circle,
  Film,
  Star,
  BookOpen,
} from 'lucide-react';
import { useTopic, useRelatedTopics, useTopicProgress } from '@/hooks/useTopics';
import { useAccess } from '@/hooks/useAccess';
import { useAuthStore } from '@/store/authStore';
import { markTopicWatched } from '@/lib/queries/progress';
import { logEvent } from '@/lib/analytics';
import { toast } from '@/store/toastStore';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { getPublishedSimulation } from '@/lib/simulations/simulationsApi';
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
  return { bg:'#E8DAFF', border:'#C4AFFF', text:'#5B3FA0', badgeBg:'#C4AFFF', badgeText:'#5B3FA0', bar:'linear-gradient(90deg,#A78BFA,#C4B5FD)', accent:'#7B5EA7', Icon: Library };
}

function PrevNextNav({ chapterId, currentTopicId, currentOrderIndex }) {
  const { topics } = useRelatedTopics(chapterId, currentTopicId, 100);
  const { t } = useLanguage();
  if (!Array.isArray(topics) || topics.length === 0) return null;
  const sorted = [...topics].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  const prevTopic = [...sorted].reverse().find((t) => (t.order_index ?? 0) < currentOrderIndex);
  const nextTopic = sorted.find((t) => (t.order_index ?? 0) > currentOrderIndex);
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '20px',
        paddingTop: '16px',
        borderTop: '1.5px solid #EDEDF5',
        gap: '12px',
      }}
    >
      {prevTopic ? (
        <Link
          to={`/topic/${prevTopic.id}`}
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '14px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            flex: 1,
          }}
        >
          <span style={{ fontSize: '18px', color: '#C4B5FD' }}>←</span>
          <div>
            <div
              style={{
                fontSize: '10px',
                color: '#9CA3AF',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '2px',
              }}
            >
              {t('topicView.previous')}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#1A1A2E' }}>
              {prevTopic.title}
            </div>
          </div>
        </Link>
      ) : (
        <div style={{ flex: 1 }} />
      )}
      {nextTopic ? (
        <Link
          to={`/topic/${nextTopic.id}`}
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '14px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
            textDecoration: 'none',
            flex: 1,
            textAlign: 'right',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '10px',
                color: '#9CA3AF',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '2px',
              }}
            >
              {t('topicView.next')}
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#1A1A2E' }}>
              {nextTopic.title}
            </div>
          </div>
          <span style={{ fontSize: '18px', color: '#C4B5FD' }}>→</span>
        </Link>
      ) : (
        <div style={{ flex: 1 }} />
      )}
    </div>
  );
}

function TopicViewInner({ topic }) {
  const userId = useAuthStore((s) => s.user?.id);
  const profile = useAuthStore((s) => s.profile);
  const { t } = useLanguage();
  const { canView } = useAccess();
  const { progress, refresh: refreshProgress } = useTopicProgress(userId, topic.id);
  const [marking, setMarking] = useState(false);

  // NEW engine: if a published code_payload simulation exists for this topic,
  // it renders in a sandboxed iframe (below) instead of the old animation_json player.
  const [sim, setSim] = useState(null);
  useEffect(() => {
    let cancelled = false;
    getPublishedSimulation(topic.id).then(({ data }) => {
      if (!cancelled) setSim(data || null);
    });
    return () => {
      cancelled = true;
    };
  }, [topic.id]);

  const subject = topic.chapter?.subject ?? null;
  const chapter = topic.chapter ?? null;
  const subjectStyle = getStyle(subject?.name ?? '');
  const SubjectIcon = subjectStyle.Icon;
  const allowed = canView(topic);
  const isCompleted = progress?.watched === true;

  useEffect(() => {
    logEvent('topic_opened', { topic_id: topic.id });
  }, [topic.id]);

  async function handleMarkComplete() {
    if (!userId || isCompleted) return;
    if (profile?.role === 'admin') return;
    setMarking(true);
    const { error } = await markTopicWatched(userId, topic.id);
    setMarking(false);
    if (error) {
      toast.error("Couldn't save progress. Please try again.");
      return;
    }
    logEvent('animation_completed', { topic_id: topic.id });
    toast.success('Marked as complete');
    refreshProgress();
  }

  return (
    <div>
      <div
        style={{
          background: subjectStyle?.bg ?? '#F5F0FF',
          border: `1.5px solid ${subjectStyle?.border ?? '#DDD0FF'}`,
          borderRadius: '20px',
          padding: '20px 24px',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            color: subjectStyle?.accent,
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          {subject && (
            <Link
              to={`/subject/${subject.id}`}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              {subject.name}
            </Link>
          )}
          {subject && chapter && <span>›</span>}
          {chapter && (
            <Link
              to={`/chapter/${chapter.id}`}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              {chapter.title}
            </Link>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 800,
              color: subjectStyle?.text ?? '#3D1F8A',
              lineHeight: 1.3,
            }}
          >
            {topic.title}
          </h1>
          {allowed && (
            <button
              type="button"
              onClick={handleMarkComplete}
              disabled={marking || isCompleted}
              style={{
                background: isCompleted ? '#3A9E6E' : subjectStyle?.accent ?? '#7B5EA7',
                color: 'white',
                border: 'none',
                borderRadius: '999px',
                padding: '8px 18px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: isCompleted || marking ? 'default' : 'pointer',
                flexShrink: 0,
                whiteSpace: 'nowrap',
                opacity: marking ? 0.7 : 1,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {isCompleted ? (
                  <>
                    <CheckCircle2 size={14} /> {t('topicView.completed')}
                  </>
                ) : (
                  <>
                    <Circle size={14} /> {t('topicView.markDone')}
                  </>
                )}
              </span>
            </button>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginTop: '12px',
            flexWrap: 'wrap',
          }}
        >
          {subject && (
            <span
              style={{
                background: subjectStyle?.badgeBg,
                color: subjectStyle?.badgeText,
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <SubjectIcon size={12} /> {subject.name}
            </span>
          )}
          {sim && (
            <span
              style={{
                background: '#EDFFF5',
                color: '#276649',
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Film size={12} /> {t('topicView.animated')}
            </span>
          )}
          {topic.is_premium && (
            <span
              style={{
                background: '#FFFBEE',
                color: '#92400E',
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Star size={12} /> {t('topicView.premium')}
            </span>
          )}
        </div>
      </div>

      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          padding: '20px 24px',
          marginBottom: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px',
          }}
        >
          <BookOpen size={14} color="#9CA3AF" />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#9CA3AF',
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
            }}
          >
            {t('topicView.explanation')}
          </span>
        </div>
        <div
          className="explanation-prose"
          style={{ fontSize: '15px', color: '#1A1A2E', lineHeight: 1.9 }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{topic.explanation ?? ''}</ReactMarkdown>
        </div>
      </div>

      {sim && (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
            }}
          >
            <span
              style={{
                background: subjectStyle?.bg,
                color: subjectStyle?.text,
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '999px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Film size={12} /> {t('topicView.animatedReaction')}
            </span>
            <span style={{ fontSize: '11px', color: '#9CA3AF', marginLeft: 'auto' }}>
              {t('topicView.interactive')}
            </span>
          </div>
          {allowed && <SimulationFrame code={sim.code_payload} title={topic.title} />}
        </>
      )}

      {chapter && (
        <PrevNextNav
          chapterId={chapter.id}
          currentTopicId={topic.id}
          currentOrderIndex={topic.order_index ?? 0}
        />
      )}
    </div>
  );
}

export default function TopicView() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { topic, loading, error } = useTopic(id);

  if (loading) {
    return <div style={{ color: '#9CA3AF', fontSize: '14px' }}>{t('topicView.loading')}</div>;
  }
  if (error || !topic) {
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
          {t('topicView.notFound')}
        </h2>
        <Link
          to="/dashboard"
          style={{ color: '#7B5EA7', fontSize: '14px', fontWeight: 700 }}
        >
          {t('topicView.backDashboard')}
        </Link>
      </div>
    );
  }

  return <TopicViewInner topic={topic} />;
}
