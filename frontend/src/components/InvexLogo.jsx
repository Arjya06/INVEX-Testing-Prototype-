/**
 * InvexLogo — bold "INVEX" wordmark only, no icon.
 *
 * Props:
 *   textSize  — font-size rem (default 1.6)
 *   style     — extra styles on the wrapper
 */
export default function InvexLogo({ textSize = 1.6, style = {} }) {
  return (
    <span
      style={{
        fontFamily: "'Space Grotesk', 'Inter', sans-serif",
        fontWeight: 900,
        fontSize: `${textSize}rem`,
        letterSpacing: '0.18em',
        background: 'linear-gradient(135deg, #FFE082 0%, #D4A843 50%, #C49A38 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        lineHeight: 1,
        userSelect: 'none',
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        filter: 'drop-shadow(0 0 18px rgba(212,168,67,0.55))',
        ...style,
      }}
    >
      INVEX
    </span>
  )
}
