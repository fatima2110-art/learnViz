export default function About() {
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div
          style={{
            display: 'inline-block',
            background: '#F0EDFF',
            color: '#7B5EA7',
            fontSize: '12px',
            fontWeight: 700,
            padding: '6px 16px',
            borderRadius: '999px',
            marginBottom: '16px',
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
          }}
        >
          About PTB Science Lab
        </div>
        <h1
          style={{
            fontSize: '32px',
            fontWeight: 800,
            color: '#2D2B55',
            marginBottom: '12px',
            lineHeight: 1.2,
          }}
        >
          Visual learning for every
          <br />
          Pakistani student
        </h1>
        <p
          style={{
            fontSize: '16px',
            color: '#6B7280',
            maxWidth: '540px',
            margin: '0 auto',
            lineHeight: 1.7,
          }}
        >
          PTB Science Lab makes Class 9–12 curriculum come alive through interactive animations,
          so students learn by seeing — not just memorizing.
        </p>
      </div>

      <div style={{ marginBottom: '48px' }}>
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#2D2B55',
            marginBottom: '20px',
          }}
        >
          What we provide
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '14px',
          }}
        >
          {[
            {
              icon: '⚗️',
              title: 'Chemistry Animations',
              desc:
                '82 topics with interactive SVG animations — atomic structure, bonding, reactions, electrochemistry and more.',
            },
            {
              icon: '⚛️',
              title: 'Physics Animations',
              desc:
                '68 topics covering kinematics, dynamics, energy, magnetism and thermal properties with live simulations.',
            },
            {
              icon: '📊',
              title: 'Progress Tracking',
              desc:
                'Track completed topics, streaks and completion percentage per subject. Pick up exactly where you left off.',
            },
            {
              icon: '🎯',
              title: 'PTB Aligned',
              desc:
                'Every topic follows the Punjab Textbook Board Class 9 curriculum — same chapters, same sequence, same content.',
            },
            {
              icon: '🌍',
              title: 'Bilingual Content',
              desc: 'All topics have both English explanations and Urdu titles for accessibility.',
            },
            {
              icon: '📱',
              title: 'Works Everywhere',
              desc: 'Fully responsive — works on mobile, tablet and desktop. No app download needed.',
            },
          ].map((item) => (
            <div
              key={item.title}
              style={{
                background: 'white',
                border: '1.5px solid #EDEDF5',
                borderRadius: '16px',
                padding: '18px 20px',
              }}
            >
              <div style={{ fontSize: '28px', marginBottom: '10px' }}>{item.icon}</div>
              <div
                style={{
                  fontWeight: 700,
                  color: '#1A1A2E',
                  fontSize: '14px',
                  marginBottom: '6px',
                }}
              >
                {item.title}
              </div>
              <div style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          background: '#F5F0FF',
          border: '1.5px solid #DDD0FF',
          borderRadius: '20px',
          padding: '28px 32px',
          marginBottom: '48px',
        }}
      >
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#2D2B55',
            marginBottom: '20px',
          }}
        >
          How to use PTB Science Lab
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { step: '1', title: 'Create a free account', desc: 'Sign up with your email. Select your class level (9–12).' },
            { step: '2', title: 'Choose your subject', desc: 'Pick Chemistry, Physics, Biology or Mathematics from your dashboard.' },
            { step: '3', title: 'Open any topic', desc: 'Each topic has a full explanation, formula breakdown, and an interactive animation.' },
            { step: '4', title: 'Play the animation', desc: 'Use Play, Pause, speed controls and step scrubber to learn at your own pace.' },
            { step: '5', title: 'Review key points', desc: 'After each animation, review the quick-recall key points cards to test yourself.' },
            { step: '6', title: 'Track your progress', desc: 'Mark topics as complete. Watch your completion percentage grow on the dashboard.' },
          ].map((s) => (
            <div key={s.step} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  flexShrink: 0,
                  background: '#7B5EA7',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '14px',
                }}
              >
                {s.step}
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 700,
                    color: '#1A1A2E',
                    fontSize: '14px',
                    marginBottom: '2px',
                  }}
                >
                  {s.title}
                </div>
                <div style={{ fontSize: '13px', color: '#6B7280' }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '48px' }}>
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#2D2B55',
            marginBottom: '20px',
          }}
        >
          🎓 Mentor & Supervisor
        </h2>
        <div
          style={{
            background: 'linear-gradient(135deg, #F5F0FF, #EDE4FF)',
            border: '1.5px solid #DDD0FF',
            borderRadius: '20px',
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7B5EA7, #A78BFA)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 800,
              fontSize: '24px',
              flexShrink: 0,
            }}
          >
            M
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '18px', color: '#2D2B55', marginBottom: '4px' }}>
              [Mentor Name]
            </div>
            <div style={{ fontSize: '13px', color: '#7B5EA7', fontWeight: 600, marginBottom: '6px' }}>
              Academic Supervisor — Big Data Analytics
            </div>
            <div style={{ fontSize: '13px', color: '#6B7280', lineHeight: 1.6, maxWidth: '480px' }}>
              Supervised the development of PTB Science Lab as a final year project,
              providing guidance on data architecture, animation systems, and educational content design.
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '48px' }}>
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#2D2B55',
            marginBottom: '20px',
          }}
        >
          👩‍💻 Team
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
          }}
        >
          {[
            {
              name: 'Maryam Nadeem',
              role: 'Founder & Full-Stack Developer',
              avatar: 'M',
              color: '#A78BFA',
              detail: 'React · Supabase · Animation Systems',
            },
            {
              name: 'Tehreem Fatima',
              role: 'Content & Curriculum',
              avatar: 'T',
              color: '#6EE7B7',
              detail: 'PTB Chemistry & Physics content',
            },
          ].map((m) => (
            <div
              key={m.name}
              style={{
                background: 'white',
                border: '1.5px solid #EDEDF5',
                borderRadius: '16px',
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${m.color}, ${m.color}99)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                  color: 'white',
                  fontWeight: 800,
                  fontSize: '20px',
                }}
              >
                {m.avatar}
              </div>
              <div style={{ fontWeight: 700, color: '#1A1A2E', fontSize: '14px', marginBottom: '4px' }}>
                {m.name}
              </div>
              <div style={{ fontSize: '12px', color: '#7B5EA7', fontWeight: 600, marginBottom: '4px' }}>
                {m.role}
              </div>
              <div style={{ fontSize: '11px', color: '#9CA3AF' }}>{m.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
