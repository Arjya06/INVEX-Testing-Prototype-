import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import InvexLogo from '../components/InvexLogo'

const features = [
  {
    icon: '🧠',
    title: 'AI Risk Profiling',
    desc: 'Our intelligent questionnaire maps your financial DNA in just 10 questions.',
  },
  {
    icon: '📊',
    title: 'Smart Fund Selection',
    desc: 'Funds scored on returns, Sharpe ratio, and expense efficiency — automatically.',
  },
  {
    icon: '💼',
    title: 'Portfolio Construction',
    desc: 'Receive a personalized equity-debt split tailored to your unique risk appetite.',
  },
]

/* ── Splash logo with fade-in animation ───────────────────────── */
function SplashLogo({ animate }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '20px',
      opacity: animate ? 1 : 0,
      transform: animate ? 'translateY(0)' : 'translateY(14px)',
      transition: 'opacity 0.55s ease 0.1s, transform 0.55s ease 0.1s',
    }}>
      <InvexLogo textSize={4.5} />
      {/* Underline accent */}
      <div style={{
        height: '2px',
        width: animate ? '160px' : '0px',
        background: 'linear-gradient(90deg, transparent, #D4A843, transparent)',
        transition: 'width 0.5s ease 0.7s',
      }} />
    </div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('intro')
  const [barsUp, setBarsUp] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setBarsUp(true), 120)
    const t2 = setTimeout(() => setPhase('fade-out'), 2300)
    const t3 = setTimeout(() => setPhase('landing'), 2800)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  /* ── Splash ──────────────────────────────────────────────────── */
  if (phase !== 'landing') {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: '#000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: phase === 'fade-out' ? 0 : 1,
          transition: 'opacity 0.5s ease',
          zIndex: 9999,
        }}
      >
        <SplashLogo animate={barsUp} />
      </div>
    )
  }

  /* ── Landing Page ─────────────────────────────────────────────── */
  return (
    <div
      style={{
        background: '#0a0a0a',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        animation: 'fadeIn 0.6s ease-out both',
      }}
    >
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px 24px 72px',
          position: 'relative',
          overflow: 'hidden',
          textAlign: 'center',
        }}
      >
        {/* Ambient glow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{
            width: '480px',
            height: '480px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(212,168,67,0.06), transparent 65%)',
          }} />
        </div>

        {/* Logo */}
        <div className="animate-fade-in-up" style={{ position: 'relative', zIndex: 1, marginBottom: '18px' }}>
          <InvexLogo textSize={3} />
        </div>

        {/* Tagline */}
        <p
          className="animate-fade-in-up"
          style={{
            color: '#555',
            fontSize: '0.68rem',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            fontWeight: 500,
            marginBottom: '28px',
            animationDelay: '0.05s',
            position: 'relative',
            zIndex: 1,
          }}
        >
          Wealth Intelligence Platform
        </p>

        {/* H1 */}
        <h1
          className="animate-fade-in-up"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 4.5vw, 3rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            color: '#e0e0e0',
            maxWidth: '720px',
            animationDelay: '0.1s',
            position: 'relative',
            zIndex: 1,
            marginBottom: '16px',
          }}
        >
          Build Your Perfect{' '}
          <span style={{ color: '#D4A843' }}>Investment Portfolio</span>
          <br />
          in Just 3 Minutes
        </h1>

        {/* Subtitle */}
        <p
          className="animate-fade-in-up"
          style={{
            color: '#555',
            fontSize: '0.95rem',
            maxWidth: '480px',
            lineHeight: 1.7,
            animationDelay: '0.15s',
            position: 'relative',
            zIndex: 1,
            marginBottom: '36px',
          }}
        >
          Answer 10 simple questions and our AI engine will recommend a{' '}
          <span style={{ color: '#D4A843' }}>personalized blend of equity and debt funds</span>{' '}
          tailored for Indian investors.
        </p>

        {/* CTA */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.2s', position: 'relative', zIndex: 1 }}>
          <button
            id="cta-start-assessment"
            onClick={() => navigate('/questionnaire')}
            className="btn-gold animate-pulse-glow"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.9rem',
              padding: '14px 40px',
              borderRadius: '10px',
              letterSpacing: '0.05em',
            }}
          >
            Start Risk Assessment →
          </button>
          <p style={{ color: '#2e2e2e', fontSize: '0.68rem', marginTop: '10px' }}>
            Free · No sign-up required · Takes 3 minutes
          </p>
        </div>

        {/* Stats row */}
        <div
          className="animate-fade-in-up"
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '52px',
            marginTop: '56px',
            animationDelay: '0.28s',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {[
            { value: '10+', label: 'Risk Factors Analyzed' },
            { value: '50+', label: 'Funds Evaluated' },
            { value: '₹0', label: 'Zero Advisory Fees' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: '#D4A843' }}>
                {s.value}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#3a3a3a', marginTop: '3px', letterSpacing: '0.04em' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Divider ──────────────────────────────────────────────── */}
      <div style={{ height: '1px', margin: '0 40px', background: 'linear-gradient(90deg, transparent, #1a1a1a, transparent)' }} />

      {/* ── How it Works ─────────────────────────────────────────── */}
      <section style={{ padding: '72px 24px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '1.4rem',
              textAlign: 'center',
              color: '#e0e0e0',
              marginBottom: '6px',
            }}
          >
            How <span style={{ color: '#D4A843' }}>Invex AI</span> Works
          </h2>
          <p style={{ textAlign: 'center', color: '#444', fontSize: '0.8rem', marginBottom: '44px' }}>
            Three steps to a smarter mutual fund portfolio
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {features.map((f, i) => (
              <div
                key={i}
                className="dark-card"
                style={{ padding: '28px 24px', textAlign: 'center' }}
              >
                <div
                  className="animate-float"
                  style={{ fontSize: '2rem', marginBottom: '14px', animationDelay: `${i * 0.5}s` }}
                >
                  {f.icon}
                </div>
                <div className="section-label" style={{ marginBottom: '8px' }}>Step {i + 1}</div>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: '#ccc',
                    marginBottom: '8px',
                  }}
                >
                  {f.title}
                </h3>
                <p style={{ fontSize: '0.8rem', color: '#555', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust card ───────────────────────────────────────────── */}
      <section style={{ padding: '0 24px 72px' }}>
        <div
          className="dark-card"
          style={{
            maxWidth: '600px',
            margin: '0 auto',
            padding: '22px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}
        >
          <div style={{ fontSize: '2rem', flexShrink: 0 }}>🛡️</div>
          <div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#ccc',
                marginBottom: '5px',
              }}
            >
              Your Data Stays Private
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#555', lineHeight: 1.6 }}>
              Invex AI doesn't store any personal data. Your risk assessment runs entirely in your
              session and is never shared with third parties.
            </p>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={{ marginTop: 'auto' }}>
        <div className="disclaimer">
          ⚠️ This tool is for educational purposes only and does not constitute SEBI-registered
          investment advice. Mutual fund investments are subject to market risks.
        </div>
      </footer>
    </div>
  )
}
