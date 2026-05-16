import { Link } from 'react-router-dom';
import { Clock, Lock, CheckCircle2, Sparkles } from 'lucide-react';

const SUBJECT_DOT = {
  chemistry:   { bg: '#A78BFA', text: '#5B3FA0' },
  physics:     { bg: '#F87171', text: '#A04030' },
  biology:     { bg: '#34D399', text: '#276649' },
  mathematics: { bg: '#60A5FA', text: '#2A5A8A' },
};

function getDot(name = '') {
  const k = name.toLowerCase();
  if (k.includes('chem')) return SUBJECT_DOT.chemistry;
  if (k.includes('phys')) return SUBJECT_DOT.physics;
  if (k.includes('bio'))  return SUBJECT_DOT.biology;
  if (k.includes('math')) return SUBJECT_DOT.mathematics;
  return { bg: '#9CA3AF', text: '#374151' };
}

function formatDuration(secs) {
  if (!secs || secs <= 0) return '— min';
  const minutes = Math.max(1, Math.round(secs / 60));
  return `${minutes} min`;
}

export function TopicCard({ topic, subjectName, watched = false, canView = true }) {
  const dot = getDot(subjectName);
  const locked = topic.is_premium && !canView;

  return (
    <Link
      to={`/topic/${topic.id}`}
      className="edu-card"
      style={{
        display: 'block',
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        padding: '16px 18px',
        textDecoration: 'none',
        color: 'inherit',
        height: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <span
          aria-hidden="true"
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '999px',
            background: dot.bg,
            flexShrink: 0,
            marginTop: '6px',
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: '#1A1A2E',
              lineHeight: 1.4,
              margin: 0,
            }}
          >
            {topic.title}
          </h3>
          {topic.title_ur && (
            <p
              style={{
                fontSize: '13px',
                color: '#9CA3AF',
                marginTop: '4px',
                marginBottom: 0,
              }}
              dir="rtl"
            >
              {topic.title_ur}
            </p>
          )}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '14px',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: '#F9FAFB',
            border: '1px solid #EDEDF5',
            borderRadius: '999px',
            padding: '4px 10px',
            fontSize: '11px',
            fontWeight: 700,
            color: '#6B7280',
          }}
        >
          <Clock size={11} />
          {formatDuration(topic.duration_secs)}
        </span>

        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {watched && !locked && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#EDFFF5',
                color: '#276649',
                borderRadius: '999px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              <CheckCircle2 size={11} />
              Watched
            </span>
          )}
          {locked && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#FFFBEE',
                color: '#92400E',
                borderRadius: '999px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              <Lock size={11} />
              Locked
            </span>
          )}
          {topic.is_premium && !locked && !watched && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#FFFBEE',
                color: '#92400E',
                borderRadius: '999px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              <Sparkles size={11} />
              Premium
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function TopicCardSkeleton() {
  return (
    <div
      style={{
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        padding: '16px 18px',
      }}
    >
      <div style={{ display: 'flex', gap: '12px' }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '999px', background: '#EDEDF5', marginTop: '6px' }} />
        <div style={{ flex: 1 }}>
          <div style={{ height: '14px', width: '70%', borderRadius: '4px', background: '#F3F4F6' }} />
          <div style={{ height: '12px', width: '40%', borderRadius: '4px', background: '#F3F4F6', marginTop: '8px' }} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '14px' }}>
        <div style={{ height: '20px', width: '70px', borderRadius: '999px', background: '#F3F4F6' }} />
        <div style={{ height: '20px', width: '70px', borderRadius: '999px', background: '#F3F4F6' }} />
      </div>
    </div>
  );
}

export default TopicCard;
