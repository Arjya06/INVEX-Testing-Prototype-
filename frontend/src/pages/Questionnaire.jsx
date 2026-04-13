import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import InvexLogo from '../components/InvexLogo'

const QUESTIONS = [
  {
    id: 1,
    question: 'How would you describe your primary goal for this investment?',
    options: [
      { text: 'To protect my initial capital at all costs (Capital Preservation).', points: 1 },
      { text: 'To generate regular income with a little bit of growth.', points: 3 },
      { text: 'To achieve a balance of capital growth and regular income.', points: 5 },
      { text: 'To grow my capital significantly over the long term (Capital Appreciation).', points: 7 },
    ],
  },
  {
    id: 2,
    question: 'How secure is your current source of income?',
    options: [
      { text: 'Not secure — I have irregular or uncertain income.', points: 1 },
      { text: 'Somewhat secure — my income fluctuates occasionally.', points: 3 },
      { text: 'Fairly secure — I have a stable job or business.', points: 5 },
      { text: 'Very secure — I have multiple stable income sources.', points: 7 },
    ],
  },
  {
    id: 3,
    question: 'What is your approximate net worth (excluding primary residence)?',
    options: [
      { text: 'Less than ₹25 Lakhs', points: 1 },
      { text: '₹25 Lakhs – ₹1 Crore', points: 3 },
      { text: '₹1 Crore – ₹5 Crores', points: 5 },
      { text: 'Greater than ₹5 Crores', points: 7 },
    ],
  },
  {
    id: 4,
    question: 'What stage of life are you currently in?',
    options: [
      { text: 'Young professional, few financial burdens, long-term wealth building.', points: 7 },
      { text: 'Establishing home/family, growing responsibilities.', points: 4 },
      { text: 'Peak earning years, planning for retirement.', points: 6 },
      { text: 'Retired or near retirement, focused on preserving wealth.', points: 2 },
    ],
  },
  {
    id: 5,
    question: 'What is your investment time horizon?',
    options: [
      { text: 'Less than 2 years (Short-term).', points: 1 },
      { text: '3–5 years (Medium-term).', points: 3 },
      { text: '6–10 years (Long-term).', points: 5 },
      { text: 'More than 10 years (Very long-term).', points: 7 },
    ],
  },
  {
    id: 6,
    question: 'Which of these potential outcomes for a one-year investment of ₹1 Lakh would you be most comfortable with?',
    options: [
      { text: 'Highest possible value: ₹1.08 Lakhs; Lowest: ₹99,000', points: 1 },
      { text: 'Highest possible value: ₹1.15 Lakhs; Lowest: ₹95,000', points: 3 },
      { text: 'Highest possible value: ₹1.25 Lakhs; Lowest: ₹88,000', points: 7 },
      { text: 'Highest possible value: ₹1.40 Lakhs; Lowest: ₹80,000', points: 9 },
    ],
  },
  {
    id: 7,
    question: 'How important is protecting your capital against losses?',
    options: [
      { text: 'Very important — protecting capital is my number one goal.', points: 1 },
      { text: 'Important, but I am comfortable with some short-term volatility.', points: 3 },
      { text: 'Somewhat important — I am prepared for reasonable volatility.', points: 7 },
      { text: 'Not important — I accept significant volatility for maximum returns.', points: 9 },
    ],
  },
  {
    id: 8,
    question: 'When making investment decisions, where does your focus lie?',
    options: [
      { text: 'I am always concerned about possible losses first.', points: 1 },
      { text: 'I am somewhat concerned about losses, but more focused on potential gains.', points: 7 },
    ],
  },
  {
    id: 9,
    question: 'If your ₹10 Lakh portfolio dropped to ₹8.5 Lakhs in a market downturn, what would you do?',
    options: [
      { text: 'Sell everything immediately to prevent further losses.', points: 1 },
      { text: 'Sell a portion to cut my losses.', points: 3 },
      { text: 'Hold and wait patiently for the market to recover.', points: 5 },
      { text: 'Invest more to bring down my average cost.', points: 7 },
    ],
  },
  {
    id: 10,
    question: 'What equity-to-debt ratio would you prefer in your portfolio?',
    options: [
      { text: 'Very low equity (20–30%) — I prefer safety.', points: 1 },
      { text: 'Balanced equity/debt (40–60%) — moderate risk.', points: 3 },
      { text: 'High equity (70–80%) — growth oriented.', points: 5 },
      { text: 'Very high equity (90%+) — maximum growth.', points: 7 },
    ],
  },
]

const API_BASE = 'http://localhost:8000'

export default function Questionnaire() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState(Array(10).fill(null))
  const [selectedOption, setSelectedOption] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [slideDirection, setSlideDirection] = useState('right')

  const question = QUESTIONS[currentStep]
  const progress = ((currentStep + 1) / QUESTIONS.length) * 100

  const handleSelect = (points, index) => {
    setSelectedOption(index)
    const newAnswers = [...answers]
    newAnswers[currentStep] = points
    setAnswers(newAnswers)
  }

  const handleNext = () => {
    if (answers[currentStep] === null) return
    if (currentStep < QUESTIONS.length - 1) {
      setSlideDirection('right')
      setSelectedOption(null)
      setCurrentStep(currentStep + 1)
      const nextAnswer = answers[currentStep + 1]
      if (nextAnswer !== null) {
        const nextQuestion = QUESTIONS[currentStep + 1]
        const idx = nextQuestion.options.findIndex(o => o.points === nextAnswer)
        setSelectedOption(idx)
      }
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setSlideDirection('left')
      const prevStep = currentStep - 1
      setCurrentStep(prevStep)
      const prevAnswer = answers[prevStep]
      if (prevAnswer !== null) {
        const prevQuestion = QUESTIONS[prevStep]
        const idx = prevQuestion.options.findIndex(o => o.points === prevAnswer)
        setSelectedOption(idx)
      } else {
        setSelectedOption(null)
      }
    }
  }

  const handleSubmit = async () => {
    if (answers[currentStep] === null) return
    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE}/api/assess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })
      const data = await response.json()
      navigate('/results', {
        state: { score: data.score, profile: data.profile, equity_pct: data.equity_pct, debt_pct: data.debt_pct },
      })
    } catch (error) {
      console.error('Assessment error:', error)
      const score = answers.reduce((a, b) => a + b, 0)
      let profile, equity_pct, debt_pct
      if (score <= 35) { profile = 'Conservative'; equity_pct = 20; debt_pct = 80 }
      else if (score <= 54) { profile = 'Moderate'; equity_pct = 60; debt_pct = 40 }
      else { profile = 'Aggressive'; equity_pct = 90; debt_pct = 10 }
      navigate('/results', { state: { score, profile, equity_pct, debt_pct } })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isLastStep = currentStep === QUESTIONS.length - 1
  const canProceed = answers[currentStep] !== null

  return (
    <div style={{
      minHeight: '100vh',
      height: '100vh',
      background: '#0a0a0a',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>

      {/* ── Top Navbar ─────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 40px',
        borderBottom: '1px solid #141414',
        flexShrink: 0,
      }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <InvexLogo textSize={1.6} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ color: '#555', fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Risk Assessment
          </span>
          <span style={{
            background: '#1a1a1a',
            border: '1px solid #2a2a2a',
            borderRadius: '999px',
            padding: '4px 14px',
            fontSize: '0.72rem',
            color: '#D4A843',
            fontWeight: 700,
            letterSpacing: '0.08em',
          }}>
            {currentStep + 1} / {QUESTIONS.length}
          </span>
        </div>
      </div>

      {/* ── Progress bar ──────────────────────────────────────── */}
      <div style={{ height: '3px', background: '#111', flexShrink: 0 }}>
        <div style={{
          height: '100%',
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #D4A843, #FFE082)',
          transition: 'width 0.4s ease',
          borderRadius: '0 2px 2px 0',
        }} />
      </div>

      {/* ── Main — two-column layout ─────────────────────────── */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        overflow: 'hidden',
      }}>

        {/* Left panel — step context */}
        <div style={{
          borderRight: '1px solid #111',
          padding: '48px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}>
          <div>
            {/* Step indicator */}
            <div style={{
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#D4A843',
              marginBottom: '10px',
            }}>
              Profile Metric {question.id}
            </div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '3.5rem',
              color: '#1a1a1a',
              lineHeight: 1,
              marginBottom: '32px',
              letterSpacing: '-0.02em',
            }}>
              {String(currentStep + 1).padStart(2, '0')}
            </div>

            {/* Step dots */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {QUESTIONS.map((_, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: i === currentStep ? '24px' : '8px',
                    height: '3px',
                    borderRadius: '2px',
                    background: i < currentStep ? '#D4A843' : i === currentStep ? '#FFE082' : '#222',
                    transition: 'all 0.3s ease',
                  }} />
                  {i === currentStep && (
                    <span style={{ fontSize: '0.6rem', color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Current
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom tip */}
          <div style={{
            background: '#111',
            border: '1px solid #1a1a1a',
            borderRadius: '10px',
            padding: '16px',
          }}>
            <div style={{ fontSize: '0.6rem', color: '#D4A843', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
              💡 Tip
            </div>
            <div style={{ fontSize: '0.75rem', color: '#444', lineHeight: 1.6 }}>
              Answer honestly for the most accurate fund recommendations tailored to you.
            </div>
          </div>
        </div>

        {/* Right panel — question + options */}
        <div style={{
          padding: '48px 60px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflowY: 'auto',
        }}>
          <div
            key={currentStep}
            className={slideDirection === 'right' ? 'animate-slide-right' : 'animate-slide-left'}
            style={{ flex: 1 }}
          >
            {/* Question text */}
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(1.4rem, 2.5vw, 2rem)',
              color: '#e8e8e8',
              lineHeight: 1.3,
              marginBottom: '36px',
              maxWidth: '680px',
            }}>
              {question.question}
            </h2>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {question.options.map((opt, i) => {
                const isSelected = selectedOption === i
                return (
                  <button
                    key={i}
                    id={`option-q${question.id}-${i}`}
                    onClick={() => handleSelect(opt.points, i)}
                    style={{
                      background: isSelected ? 'rgba(212,168,67,0.06)' : '#111',
                      border: `1.5px solid ${isSelected ? '#D4A843' : '#1e1e1e'}`,
                      borderRadius: '12px',
                      padding: '20px 24px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = '#333' }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = '#1e1e1e' }}
                  >
                    {/* Radio indicator */}
                    <div style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      border: `2px solid ${isSelected ? '#D4A843' : '#333'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                    }}>
                      {isSelected && (
                        <div style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: '#D4A843',
                        }} />
                      )}
                    </div>
                    {/* Option text */}
                    <span style={{
                      fontSize: '0.95rem',
                      color: isSelected ? '#e0e0e0' : '#777',
                      fontWeight: isSelected ? 500 : 400,
                      lineHeight: 1.5,
                      transition: 'color 0.2s ease',
                    }}>
                      {opt.text}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Navigation ─────────────────────────────────────── */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '40px',
            paddingTop: '24px',
            borderTop: '1px solid #111',
          }}>
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              style={{
                background: 'none',
                border: '1px solid #1e1e1e',
                borderRadius: '8px',
                padding: '12px 28px',
                color: currentStep === 0 ? '#222' : '#555',
                fontSize: '0.78rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                fontWeight: 600,
                cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => { if (currentStep > 0) e.currentTarget.style.borderColor = '#333' }}
              onMouseLeave={e => { if (currentStep > 0) e.currentTarget.style.borderColor = '#1e1e1e' }}
            >
              ← Back
            </button>

            {isLastStep ? (
              <button
                id="submit-assessment"
                onClick={handleSubmit}
                disabled={!canProceed || isSubmitting}
                style={{
                  background: canProceed && !isSubmitting
                    ? 'linear-gradient(135deg, #D4A843, #C49A38)'
                    : '#1a1a1a',
                  color: canProceed && !isSubmitting ? '#000' : '#333',
                  fontWeight: 700,
                  padding: '14px 40px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: canProceed && !isSubmitting ? 'pointer' : 'not-allowed',
                  fontSize: '0.88rem',
                  letterSpacing: '0.05em',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: canProceed && !isSubmitting ? '0 4px 20px rgba(212,168,67,0.25)' : 'none',
                }}
              >
                {isSubmitting ? (
                  <>
                    <svg style={{ animation: 'spin 1s linear infinite', width: 16, height: 16 }} viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.3" />
                      <path fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Submit & View Results →'
                )}
              </button>
            ) : (
              <button
                id="next-question"
                onClick={handleNext}
                disabled={!canProceed}
                style={{
                  background: canProceed
                    ? 'linear-gradient(135deg, #D4A843, #C49A38)'
                    : '#1a1a1a',
                  color: canProceed ? '#000' : '#333',
                  fontWeight: 700,
                  padding: '14px 40px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: canProceed ? 'pointer' : 'not-allowed',
                  fontSize: '0.88rem',
                  letterSpacing: '0.05em',
                  transition: 'all 0.2s ease',
                  boxShadow: canProceed ? '0 4px 20px rgba(212,168,67,0.25)' : 'none',
                }}
                onMouseEnter={e => { if (canProceed) e.currentTarget.style.transform = 'translateY(-1px)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)' }}
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
