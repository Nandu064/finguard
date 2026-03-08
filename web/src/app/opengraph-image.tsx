import { ImageResponse } from 'next/og'

export const runtime     = 'edge'
export const alt         = 'FinGuard — Free Portfolio Risk Analytics Dashboard'
export const size        = { width: 1200, height: 630 }
export const contentType = 'image/png'

/**
 * Dynamically generated Open Graph image — served at /opengraph-image.
 * Next.js App Router automatically wires this to og:image and twitter:image.
 * No external image file needed.
 */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: '#030712',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Ambient glow — top left */}
        <div
          style={{
            position: 'absolute',
            top: -200,
            left: -200,
            width: 700,
            height: 700,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99,102,241,0.35) 0%, transparent 70%)',
          }}
        />
        {/* Ambient glow — bottom right */}
        <div
          style={{
            position: 'absolute',
            bottom: -200,
            right: -100,
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(79,70,229,0.25) 0%, transparent 70%)',
          }}
        />

        {/* Main content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '72px 80px',
            flex: 1,
            position: 'relative',
          }}
        >
          {/* Logo row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 48 }}>
            {/* Icon */}
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #818cf8, #3730a3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
              }}
            >
              📈
            </div>
            <span style={{ fontSize: 36, fontWeight: 700, color: '#e5e7eb', letterSpacing: -1 }}>
              FinGuard
            </span>
            <div
              style={{
                marginLeft: 4,
                padding: '4px 14px',
                borderRadius: 100,
                background: 'rgba(99,102,241,0.2)',
                border: '1px solid rgba(99,102,241,0.4)',
                fontSize: 14,
                color: '#a5b4fc',
                fontWeight: 600,
              }}
            >
              FREE
            </div>
          </div>

          {/* Headline */}
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              color: 'white',
              lineHeight: 1.1,
              letterSpacing: -2,
              marginBottom: 24,
              maxWidth: 700,
            }}
          >
            Portfolio Risk{' '}
            <span style={{ color: '#818cf8' }}>Analytics</span>
          </div>

          {/* Sub-headline */}
          <div style={{ fontSize: 24, color: '#9ca3af', marginBottom: 56, maxWidth: 620 }}>
            Sharpe ratio, VaR, Monte Carlo simulation, efficient frontier & more.
            Institutional-grade tools — free forever.
          </div>

          {/* Feature pills */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              '📊 10+ Risk Metrics',
              '🎲 Monte Carlo',
              '🌍 12 Currencies',
              '📈 Benchmark vs SPY',
              '⚡ Live Prices',
            ].map((f) => (
              <div
                key={f}
                style={{
                  padding: '8px 20px',
                  borderRadius: 100,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#d1d5db',
                  fontSize: 18,
                  fontWeight: 500,
                }}
              >
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 80px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.02)',
          }}
        >
          <span style={{ color: '#4b5563', fontSize: 18 }}>finguard.app</span>
          <span style={{ color: '#4b5563', fontSize: 18 }}>No credit card · No limits</span>
        </div>
      </div>
    ),
    { ...size },
  )
}
