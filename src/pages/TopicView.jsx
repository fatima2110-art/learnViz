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
  Calculator,
  Globe,
} from 'lucide-react';
import { useTopic, useRelatedTopics, useTopicProgress } from '@/hooks/useTopics';
import { useAccess } from '@/hooks/useAccess';
import { useAuthStore } from '@/store/authStore';
import { markTopicWatched } from '@/lib/queries/progress';
import { logEvent } from '@/lib/analytics';
import { toast } from '@/store/toastStore';
import { AnimationPlayer } from '@/components/animation/AnimationPlayer';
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

const KP_COLORS = [
  { bg:'#F5F0FF', border:'#DDD0FF', nb:'#DDD0FF', nt:'#5B3FA0' },
  { bg:'#EDFFF5', border:'#B8EDCF', nb:'#B8EDCF', nt:'#276649' },
  { bg:'#FFF5F0', border:'#FFD8C8', nb:'#FFD8C8', nt:'#A04030' },
  { bg:'#F0F8FF', border:'#C0DCFF', nb:'#C0DCFF', nt:'#2A5A8A' },
  { bg:'#FFFBEE', border:'#FFE9A0', nb:'#FFE9A0', nt:'#92400E' },
  { bg:'#FFF0F5', border:'#FFD6E7', nb:'#FFD6E7', nt:'#9D174D' },
];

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
          {(topic.animation_json || sim) && (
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

      {topic.animation_json?.formula && (
        <div
          style={{
            background: '#FFFBEE',
            border: '1.5px solid #FFE9A0',
            borderRadius: '16px',
            padding: '18px 20px',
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
            <Calculator size={14} color="#92400E" />
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#92400E',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
              }}
            >
              {t('topicView.formula')}
            </span>
          </div>
          <div
            style={{
              background: '#2D2B55',
              color: 'white',
              fontFamily: 'monospace',
              fontSize: '18px',
              fontWeight: 700,
              padding: '10px 22px',
              borderRadius: '12px',
              display: 'inline-block',
              marginBottom: '14px',
            }}
          >
            {topic.animation_json.formula.expression}
          </div>
          {Array.isArray(topic.animation_json.formula.symbols) && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {topic.animation_json.formula.symbols.map(({ sym, meaning }) => (
                <div
                  key={sym}
                  style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}
                >
                  <code
                    style={{
                      background: '#FFF0C8',
                      color: '#92400E',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      flexShrink: 0,
                    }}
                  >
                    {sym}
                  </code>
                  <span style={{ fontSize: '12px', color: '#6B7280', lineHeight: 1.5 }}>
                    {meaning}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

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

      {!sim && topic.animation_json && (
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
          {allowed && (
            <AnimationPlayer
              animationJson={topic.animation_json}
              onComplete={handleMarkComplete}
              onStart={() => logEvent('animation_started', { topic_id: topic.id })}
              onReplay={() => logEvent('animation_replayed', { topic_id: topic.id })}
            />
          )}
        </>
      )}

      {topic.animation_json?.real_life_example && (
        <div
          style={{
            background: '#EDFFF5',
            borderLeft: '4px solid #6EE7B7',
            borderRadius: '0 14px 14px 0',
            padding: '14px 18px',
            marginTop: '14px',
            marginBottom: '14px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
          }}
        >
          <Globe size={20} color="#065F46" style={{ flexShrink: 0 }} />
          <div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#065F46',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: '4px',
              }}
            >
              {t('topicView.realLifeExample')}
            </div>
            <p style={{ fontSize: '13px', color: '#065F46', lineHeight: '1.6' }}>
              {topic.animation_json.real_life_example}
            </p>
          </div>
        </div>
      )}

      {topic.animation_json?.key_points?.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px',
            }}
          >
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#2D2B55',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Star size={15} color="#F59E0B" fill="#F59E0B" /> {t('topicView.keyPoints')}
            </span>
            <span
              style={{
                background: '#FFFBEE',
                color: '#92400E',
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              {topic.animation_json.key_points.length}
            </span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '10px',
            }}
          >
            {topic.animation_json.key_points.map((pt, i) => {
              const c = KP_COLORS[i % KP_COLORS.length];
              return (
                <div
                  key={i}
                  style={{
                    background: c.bg,
                    border: `1.5px solid ${c.border}`,
                    borderRadius: '14px',
                    padding: '12px 14px',
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'flex-start',
                  }}
                >
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '8px',
                      background: c.nb,
                      color: c.nt,
                      fontSize: '11px',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </div>
                  <span
                    style={{
                      fontSize: '13px',
                      color: '#374151',
                      lineHeight: '1.5',
                      fontWeight: 600,
                    }}
                  >
                    {pt}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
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
