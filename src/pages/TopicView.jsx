import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTopic, useRelatedTopics, useTopicProgress } from '@/hooks/useTopics';
import { useAccess } from '@/hooks/useAccess';
import { useAuthStore } from '@/store/authStore';
import { markTopicWatched } from '@/lib/queries/progress';
import { logEvent } from '@/lib/analytics';
import { toast } from '@/store/toastStore';
import { AnimationPlayer } from '@/components/animation/AnimationPlayer';

const SUBJECT_STYLE = {
  chemistry:   { bg:'#F5F0FF', border:'#DDD0FF', text:'#5B3FA0', badgeBg:'#DDD0FF', badgeText:'#5B3FA0', bar:'linear-gradient(90deg,#A78BFA,#C4B5FD)', accent:'#7B5EA7', emoji:'⚗️' },
  physics:     { bg:'#FFF5F0', border:'#FFD8C8', text:'#A04030', badgeBg:'#FFD8C8', badgeText:'#A04030', bar:'linear-gradient(90deg,#FCA5A5,#F87171)', accent:'#C06080', emoji:'⚛️' },
  biology:     { bg:'#E8F8F0', border:'#B8EDCF', text:'#276649', badgeBg:'#B8EDCF', badgeText:'#276649', bar:'linear-gradient(90deg,#6EE7B7,#34D399)', accent:'#3A9E6E', emoji:'🌿' },
  mathematics: { bg:'#F0F8FF', border:'#C0DCFF', text:'#2A5A8A', badgeBg:'#C0DCFF', badgeText:'#2A5A8A', bar:'linear-gradient(90deg,#93C5FD,#60A5FA)', accent:'#4A90C4', emoji:'📐' },
};

function getStyle(name = '') {
  const k = name.toLowerCase();
  if (k.includes('chem')) return SUBJECT_STYLE.chemistry;
  if (k.includes('phys')) return SUBJECT_STYLE.physics;
  if (k.includes('bio'))  return SUBJECT_STYLE.biology;
  if (k.includes('math')) return SUBJECT_STYLE.mathematics;
  return { bg:'#F5F0FF', border:'#DDD0FF', text:'#5B3FA0', badgeBg:'#DDD0FF', badgeText:'#5B3FA0', bar:'linear-gradient(90deg,#A78BFA,#C4B5FD)', accent:'#7B5EA7', emoji:'📚' };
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
              Previous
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
              Next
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
  const { canView } = useAccess();
  const { progress, refresh: refreshProgress } = useTopicProgress(userId, topic.id);
  const [marking, setMarking] = useState(false);

  const subject = topic.chapter?.subject ?? null;
  const chapter = topic.chapter ?? null;
  const subjectStyle = getStyle(subject?.name ?? '');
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
              {isCompleted ? '✅ Completed' : '○ Mark Done'}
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
              }}
            >
              {subjectStyle?.emoji} {subject.name}
            </span>
          )}
          {topic.animation_json && (
            <span
              style={{
                background: '#EDFFF5',
                color: '#276649',
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 12px',
                borderRadius: '999px',
              }}
            >
              🎬 Animated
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
              }}
            >
              ⭐ Premium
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
          <span>📖</span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#9CA3AF',
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
            }}
          >
            Explanation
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
            <span>🧮</span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#92400E',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
              }}
            >
              Formula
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

      {topic.animation_json && (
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
              }}
            >
              🎬 Animated Reaction
            </span>
            <span style={{ fontSize: '11px', color: '#9CA3AF', marginLeft: 'auto' }}>
              Interactive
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
          <span style={{ fontSize: '20px', flexShrink: 0 }}>🌍</span>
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
              Real-Life Example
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
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#2D2B55' }}>
              ⭐ Key Points — Quick Recall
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
  const { topic, loading, error } = useTopic(id);

  if (loading) {
    return <div style={{ color: '#9CA3AF', fontSize: '14px' }}>Loading…</div>;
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
          Topic not found
        </h2>
        <Link
          to="/dashboard"
          style={{ color: '#7B5EA7', fontSize: '14px', fontWeight: 700 }}
        >
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  return <TopicViewInner topic={topic} />;
}
