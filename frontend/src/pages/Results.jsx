import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AllocationPie from '../components/AllocationPie'
import FundTable from '../components/FundTable'
import MonteCarloChart from '../components/MonteCarloChart'
import InvexLogo from '../components/InvexLogo'

const API_BASE = 'http://localhost:8000'

const PROFILE_DESCRIPTIONS = {
  Conservative: 'You seek safety above all else. You prefer capital preservation and are comfortable with lower returns in exchange for stability and peace of mind.',
  Moderate: "You seek a balance between growth and safety. You're willing to accept a reasonable amount of risk and market fluctuation for the potential of higher long-term returns.",
  Aggressive: 'You seek maximum capital growth and can withstand significant market volatility. Your long-term wealth creation goal takes priority over short-term stability.',
}

const AI_ANALYSIS = {
  Conservative: `Dear Investor,

Congratulations on taking this crucial step towards understanding your financial goals and initiating your investment journey! This proactive approach is the foundation of successful financial planning.

Your risk assessment indicates that you are a "Conservative" investor. This means you prioritize the safety of your capital above all else. As a Conservative investor, you value stability and are most comfortable with investments that protect your principal, even if this means accepting lower potential returns.

Your investment horizon is likely short to medium-term, and unexpected losses — even temporary ones — would cause you significant concern. The cornerstone of a Conservative portfolio in the Indian market is a strong allocation to fixed-income (debt) instruments.

Key investment principles for your profile:
1. **Prioritize Capital Safety:** Allocate the majority of your portfolio to high-quality debt funds such as liquid, ultra-short-term, and short-duration funds from reputable AMCs.
2. **Quality Over Yield:** Choose AAA-rated debt funds and government securities-focused funds over high-yield credit risk funds.
3. **Liquidity Matters:** Keep a portion in liquid funds for easy access without exit load penalties.`,

  Moderate: `Dear Investor,

Congratulations on taking this crucial step towards understanding your financial goals and initiating your investment journey! This proactive approach is the foundation of successful financial planning.

Your risk assessment score indicates that you are a "Moderate" investor. This is an excellent starting point, and it signifies a balanced approach to wealth creation. As a Moderate investor, you are likely comfortable with a reasonable degree of market fluctuation and understand that higher returns often come with some level of risk. However, you also value stability and prefer not to expose your capital to extreme volatility.

You are typically looking for growth that can outpace inflation over the medium to long term, without excessive speculative risk. Your investment horizon is likely medium to long-term, allowing your investments time to grow and ride out shorter-term market corrections.

Based on your moderate profile, here are a few key investment principles that can guide your portfolio construction in the Indian market:
1. **Embrace a Balanced Asset Allocation:** For a moderate investor, the cornerstone of a healthy portfolio is a judicious blend of growth-oriented assets (like equity) and stability-providing assets (like debt).
2. **Diversify Within Equity:** Don't concentrate entirely in one type of equity fund. A mix of large-cap for stability, flexi-cap for dynamic allocation, and potentially some hybrid funds can serve you well.
3. **Debt as a Stabilizer:** Your debt allocation should focus on quality — short to medium duration funds and corporate bond funds with high credit ratings act as a buffer during equity market downturns.`,

  Aggressive: `Dear Investor,

Congratulations on taking this crucial step towards understanding your financial goals and initiating your investment journey! This proactive approach is the foundation of successful financial planning.

Your risk assessment indicates that you are an "Aggressive" investor. This means you are willing to accept significant short-term volatility in pursuit of maximum long-term capital appreciation. Your investment horizon is long-term, giving you the time to ride out market cycles.

As an Aggressive investor in the Indian market, your portfolio should be heavily tilted towards equity. The power of compounding over a long period in equity markets can generate substantial wealth, but requires the discipline to stay invested during downturns.

Key investment principles for your profile:
1. **Equity-Heavy Portfolio:** A dominant allocation to equity is appropriate. This can include large-cap for stability, mid-cap for higher growth potential, and a selective allocation to small-cap funds for maximum long-term returns.
2. **Stay the Course:** The biggest risk for an aggressive investor is panic-selling during market corrections. Stay disciplined and continue SIPs through market downturns.
3. **Periodic Rebalancing:** Review and rebalance your portfolio annually to maintain your target allocation as markets move.`,
}

const NEWS_SOURCES = [
  { source: 'economictimes.com', url: 'https://economictimes.indiatimes.com/markets/mutual-funds' },
  { source: 'livemint.com', url: 'https://www.livemint.com/mutual-fund' },
  { source: 'moneycontrol.com', url: 'https://www.moneycontrol.com/mutual-funds/' },
  { source: 'valueresearchonline.com', url: 'https://www.valueresearchonline.com/funds/selector/' },
  { source: 'zerodha.com', url: 'https://coin.zerodha.com/funds' },
]

export default function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const [fundData, setFundData] = useState(null)
  const [loading, setLoading] = useState(true)

  const { score, profile, equity_pct, debt_pct } = location.state || {}

  useEffect(() => {
    if (!profile) {
      navigate('/')
      return
    }

    const fetchRecommendations = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/recommend`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile }),
        })
        const data = await response.json()
        setFundData(data)
      } catch (error) {
        console.error('Recommendation error:', error)
        setFundData(getFallbackData(profile))
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [profile, navigate])

  if (!profile) return null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0a' }}>
        <div className="text-center animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <InvexLogo textSize={3} />
          <div className="text-2xl animate-float">📊</div>
          <h2 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)', color: '#e0e0e0' }}>
            Analyzing Your Profile...
          </h2>
          <p className="text-xs" style={{ color: '#444' }}>Building your personalized recommendations</p>
          <div style={{ width: 120 }}>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: '70%' }} />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0a0a0a' }}>

      {/* ── Top Logo Bar ──────────────────────────────────────────────── */}
      <div style={{
        borderBottom: '1px solid #141414',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <InvexLogo textSize={1.6} />
        </button>
        <button
          onClick={() => navigate('/questionnaire')}
          style={{
            background: 'none',
            border: '1px solid #222',
            borderRadius: '8px',
            padding: '7px 18px',
            color: '#666',
            fontSize: '0.72rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontWeight: 600,
            transition: 'all 0.2s ease',
          }}
        >
          Recalibrate Risk Profile
        </button>
      </div>

      <main className="flex-1 px-6 py-8">
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

          {/* ── Investment Archetype Hero ─────────────────────────────── */}
          <div className="animate-fade-in-up" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{
              fontSize: '0.62rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#555',
              marginBottom: '10px',
            }}>
              Investment Archetype
            </div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.5rem, 6vw, 4rem)',
              fontWeight: 800,
              color: '#D4A843',
              lineHeight: 1.1,
              marginBottom: '16px',
            }}>
              {profile}
            </h1>
            <p style={{
              color: '#666',
              fontSize: '0.88rem',
              maxWidth: '480px',
              margin: '0 auto',
              lineHeight: 1.7,
            }}>
              {PROFILE_DESCRIPTIONS[profile]}
            </p>
          </div>

          {/* ── AI Analysis + Allocation ─────────────────────────────── */}
          <div
            className="animate-fade-in-up"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 280px',
              gap: '16px',
              marginBottom: '32px',
              animationDelay: '0.08s',
            }}
          >
            {/* AI Analysis Card */}
            <div className="glass-card p-7">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '18px',
              }}>
                <div style={{
                  width: '3px',
                  height: '16px',
                  background: '#D4A843',
                  borderRadius: '2px',
                  flexShrink: 0,
                }} />
                <span style={{
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#e0e0e0',
                }}>
                  Expert AI Analysis
                </span>
              </div>
              <div style={{
                color: '#777',
                fontSize: '0.82rem',
                lineHeight: 1.8,
                whiteSpace: 'pre-line',
              }}>
                {AI_ANALYSIS[profile]}
              </div>

              {/* Score stats */}
              <div style={{
                display: 'flex',
                gap: '24px',
                marginTop: '24px',
                paddingTop: '20px',
                borderTop: '1px solid #1a1a1a',
              }}>
                <div>
                  <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444', marginBottom: '4px' }}>Risk Score</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: '#D4A843' }}>
                    {score}<span style={{ fontSize: '0.72rem', color: '#444', fontWeight: 400 }}>/72</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444', marginBottom: '4px' }}>Equity</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: '#D4A843' }}>{equity_pct}%</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444', marginBottom: '4px' }}>Debt</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: '#888' }}>{debt_pct}%</div>
                </div>
              </div>
            </div>

            {/* Allocation Pie */}
            <AllocationPie equityPct={equity_pct} debtPct={debt_pct} />
          </div>

          {/* ── Monte Carlo Projection ───────────────────────────────── */}
          {fundData && (
            <div className="animate-fade-in-up" style={{ marginBottom: '32px', animationDelay: '0.12s' }}>
              <MonteCarloChart projection={fundData.projection} />
            </div>
          )}

          {/* ── Fund Card Grid ───────────────────────────────────────── */}
          {fundData && (
            <div className="animate-fade-in-up" style={{ marginBottom: '32px', animationDelay: '0.16s' }}>
              <FundTable funds={fundData.funds} profile={profile} />
            </div>
          )}

          {/* ── Latest Market News ───────────────────────────────────── */}
          <div className="animate-fade-in-up" style={{ marginBottom: '32px', animationDelay: '0.22s' }}>
            <div className="glass-card p-6" style={{ borderColor: '#1a2338' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <span style={{ fontSize: '1rem' }}>📰</span>
                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: '#e0e0e0',
                }}>
                  Latest Market News
                </h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {NEWS_SOURCES.map((item, i) => (
                  <a
                    key={i}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'none' }}
                  >
                    <div className="news-item">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            color: '#D4A843',
                            marginBottom: '3px',
                          }}>
                            {item.source}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#3a4a6a' }}>
                            vertexaisearch.cloud.google.com
                          </div>
                        </div>
                        <div style={{ fontSize: '0.65rem', color: '#3a4a6a', flexShrink: 0, marginLeft: '16px' }}>
                          Live
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* ── Bottom CTA ───────────────────────────────────────────── */}
          <div
            className="animate-fade-in-up"
            style={{ display: 'flex', justifyContent: 'center', animationDelay: '0.28s' }}
          >
            <button
              onClick={() => navigate('/questionnaire')}
              style={{
                background: 'none',
                border: 'none',
                color: '#333',
                fontSize: '0.62rem',
                letterSpacing: '0.25em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                fontWeight: 600,
                padding: '10px 20px',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={e => e.target.style.color = '#666'}
              onMouseLeave={e => e.target.style.color = '#333'}
            >
              Recalibrate Risk Profile
            </button>
          </div>

        </div>
      </main>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer>
        <div className="disclaimer">
          ⚠️ This tool is for educational purposes only and does not constitute SEBI-registered investment advice.
          Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully before investing.
        </div>
      </footer>
    </div>
  )
}


// ── Fallback Data (matches backend/my_funds.csv) ─────────────────────────────

function getFallbackData(profile) {
  const params = {
    Conservative: { opt: 0.09,  med: 0.08,  con: 0.07 },
    Moderate:     { opt: 0.14,  med: 0.12,  con: 0.10 },
    Aggressive:   { opt: 0.18,  med: 0.155, con: 0.13 },
  }
  const p = params[profile] || params.Moderate
  const projection = Array.from({ length: 11 }, (_, year) => ({
    year,
    optimistic:   Math.round(100000 * Math.pow(1 + p.opt, year)),
    median:       Math.round(100000 * Math.pow(1 + p.med, year)),
    conservative: Math.round(100000 * Math.pow(1 + p.con, year)),
  }))

  const funds = {
    Conservative: [
      { name: 'Aditya Birla Sun Life Liquid Fund', amc: 'Aditya Birla Sun Life AMC', category: 'Liquid Fund', return_3y: '7.13%', expense_ratio: '0.21%', score: 62, risk_level: 'Low to Moderate' },
      { name: 'Axis Liquid Fund', amc: 'Axis Mutual Fund', category: 'Liquid Fund', return_3y: '7.11%', expense_ratio: '0.17%', score: 61, risk_level: 'Low to Moderate' },
      { name: 'Kotak Debt Hybrid Fund', amc: 'Kotak Mahindra AMC', category: 'Conservative Hybrid', return_3y: '10.95%', expense_ratio: '0.45%', score: 34, risk_level: 'Moderate' },
      { name: 'UTI Conservative Hybrid Fund', amc: 'UTI AMC', category: 'Conservative Hybrid', return_3y: '9.34%', expense_ratio: '1.18%', score: 33, risk_level: 'Moderate' },
      { name: 'ICICI Prudential Regular Savings Fund', amc: 'ICICI Prudential AMC', category: 'Conservative Hybrid', return_3y: '8.5%', expense_ratio: '0.68%', score: 30, risk_level: 'Moderate' },
      { name: 'SBI Conservative Hybrid Fund', amc: 'SBI Funds Management', category: 'Conservative Hybrid', return_3y: '9.70%', expense_ratio: '1.05%', score: 28, risk_level: 'Moderate' },
      { name: 'ICICI Prudential Short Term Fund', amc: 'ICICI Prudential AMC', category: 'Short Duration', return_3y: '8.30%', expense_ratio: '0.45%', score: 14, risk_level: 'Low to Moderate' },
      { name: 'SBI Short Term Debt Fund', amc: 'SBI Funds Management', category: 'Short Duration', return_3y: '7.85%', expense_ratio: '0.35%', score: 15, risk_level: 'Low to Moderate' },
    ],
    Moderate: [
      { name: 'JM Flexicap Fund', amc: 'JM Financial AMC', category: 'Flexi Cap', return_3y: '23.1%', expense_ratio: '0.57%', score: 67, risk_level: 'Very High' },
      { name: 'Parag Parikh Flexi Cap Fund', amc: 'Parag Parikh AMC', category: 'Flexi Cap', return_3y: '21.7%', expense_ratio: '0.63%', score: 62, risk_level: 'Very High' },
      { name: 'ICICI Prudential Equity & Debt Fund', amc: 'ICICI Prudential AMC', category: 'Aggressive Hybrid', return_3y: '23.00%', expense_ratio: '0.67%', score: 56, risk_level: 'Very High' },
      { name: 'PGIM India Flexi Cap Fund', amc: 'PGIM India AMC', category: 'Flexi Cap', return_3y: '20.5%', expense_ratio: '0.72%', score: 58, risk_level: 'Very High' },
      { name: 'Invesco India Aggressive Hybrid Fund', amc: 'Invesco AMC', category: 'Aggressive Hybrid', return_3y: '15.56%', expense_ratio: '0.32%', score: 54, risk_level: 'Very High' },
      { name: 'HDFC Hybrid Equity Fund', amc: 'HDFC AMC', category: 'Aggressive Hybrid', return_3y: '12.60%', expense_ratio: '0.28%', score: 51, risk_level: 'Very High' },
      { name: 'Nippon India Large Cap Fund', amc: 'Nippon India AMC', category: 'Large Cap', return_3y: '18.00%', expense_ratio: '0.86%', score: 47, risk_level: 'Very High' },
      { name: 'HDFC Flexi Cap Fund', amc: 'HDFC AMC', category: 'Flexi Cap', return_3y: '22.8%', expense_ratio: '0.81%', score: 34, risk_level: 'Very High' },
    ],
    Aggressive: [
      { name: 'Edelweiss Small Cap Fund', amc: 'Edelweiss AMC', category: 'Small Cap', return_3y: '21.85%', expense_ratio: '0.38%', score: 37, risk_level: 'Very High' },
      { name: 'Edelweiss Mid Cap Fund', amc: 'Edelweiss AMC', category: 'Mid Cap', return_3y: '23.07%', expense_ratio: '0.40%', score: 49, risk_level: 'Very High' },
      { name: 'Motilal Oswal Midcap Fund', amc: 'Motilal Oswal AMC', category: 'Mid Cap', return_3y: '23.7%', expense_ratio: '0.69%', score: 43, risk_level: 'Very High' },
      { name: 'Invesco India Mid Cap Fund', amc: 'Invesco AMC', category: 'Mid Cap', return_3y: '19.7%', expense_ratio: '0.70%', score: 40, risk_level: 'Very High' },
      { name: 'Quant Multi Asset Fund', amc: 'Quant Mutual Fund', category: 'Multi-Asset Allocation', return_3y: '23%', expense_ratio: '0.58%', score: 41, risk_level: 'High' },
      { name: 'DSP Healthcare Fund', amc: 'DSP AMC', category: 'Sectoral - Healthcare', return_3y: '23.62%', expense_ratio: '0.57%', score: 56, risk_level: 'Very High' },
      { name: 'Nippon India Small Cap Fund', amc: 'Nippon India AMC', category: 'Small Cap', return_3y: '24.38%', expense_ratio: '0.68%', score: 28, risk_level: 'Very High' },
      { name: 'ICICI Prudential Technology Fund', amc: 'ICICI Prudential AMC', category: 'Sectoral - Technology', return_3y: '11.38%', expense_ratio: '0.98%', score: 28, risk_level: 'Very High' },
    ],
  }

  return { funds: funds[profile] || funds.Moderate, projection }
}
