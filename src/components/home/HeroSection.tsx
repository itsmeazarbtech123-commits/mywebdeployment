import Link from 'next/link'

export function HeroSection() {
  return (
    <section style={{
      position: 'relative',
      overflow: 'hidden',
      minHeight: '92vh',
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(160deg, #0c4a6e 0%, #0e7490 30%, #0891b2 60%, #06b6d4 100%)',
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `radial-gradient(circle at 20% 80%, rgba(6,182,212,0.25) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(14,116,144,0.4) 0%, transparent 50%)`,
      }} />
      {/* Wave bottom */}
      <div style={{
        position: 'absolute', bottom: -2, left: 0, right: 0,
        height: 80,
        background: 'var(--bg-base)',
        clipPath: 'ellipse(55% 100% at 50% 100%)',
      }} />

      {/* Animated circles */}
      {[
        { size: 400, x: '-10%', y: '-15%', opacity: 0.07 },
        { size: 300, x: '70%', y: '60%', opacity: 0.06 },
        { size: 200, x: '85%', y: '-5%', opacity: 0.08 },
      ].map((c, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: c.size, height: c.size,
          borderRadius: '50%',
          background: 'white',
          opacity: c.opacity,
          left: c.x, top: c.y,
          filter: 'blur(40px)',
        }} />
      ))}

      <div className="container" style={{ position: 'relative', zIndex: 1, paddingTop: '3rem', paddingBottom: '5rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '3rem',
          alignItems: 'center',
        }}>
          {/* Left content */}
          <div className="fade-in">
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(8px)',
              borderRadius: 'var(--radius-full)',
              padding: '0.375rem 1rem',
              marginBottom: '1.5rem',
              border: '1px solid rgba(255,255,255,0.25)',
            }}>
              <span style={{ fontSize: '1rem' }}>🐟</span>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'rgba(255,255,255,0.95)' }}>
                Daily Fresh Catch · Same-Day Delivery
              </span>
            </div>

            <h1 style={{
              fontSize: 'clamp(2.25rem, 5vw, 3.75rem)',
              fontWeight: 900,
              color: 'white',
              lineHeight: 1.1,
              marginBottom: '1.25rem',
            }}>
              Premium Seafood,{' '}
              <span style={{
                background: 'linear-gradient(135deg, #fde68a, #fbbf24)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                Ocean Fresh
              </span>{' '}
              to Your Door
            </h1>

            <p style={{
              fontSize: '1.0625rem',
              color: 'rgba(255,255,255,0.82)',
              lineHeight: 1.7,
              marginBottom: '2rem',
              maxWidth: 460,
            }}>
              Order fish, prawns, crabs, lobster & more. Sourced daily from local fishermen, 
              professionally cleaned & delivered within hours.
            </p>

            <div style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
              <Link href="/shop" className="btn btn-lg" style={{
                background: 'white',
                color: 'var(--primary-dark)',
                fontWeight: 700,
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              }}>
                🛒 Shop Now
              </Link>
              <Link href="/shop?filter=fresh" className="btn btn-lg btn-outline" style={{
                borderColor: 'rgba(255,255,255,0.5)',
                color: 'white',
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(8px)',
              }}>
                See Today's Fresh
              </Link>
            </div>

            {/* Stats */}
            <div style={{
              display: 'flex', gap: '2rem',
              marginTop: '2.5rem', paddingTop: '2rem',
              borderTop: '1px solid rgba(255,255,255,0.2)',
              flexWrap: 'wrap',
            }}>
              {[
                { value: '50+', label: 'Varieties' },
                { value: '10K+', label: 'Happy Customers' },
                { value: '4.8★', label: 'Rating' },
                { value: '<3hr', label: 'Avg Delivery' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>{value}</div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right – visual */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}>
            {/* Circular glow */}
            <div style={{
              position: 'absolute',
              width: 420, height: 420,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)',
            }} />

            <div style={{
              position: 'relative',
              width: 380, height: 380,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(12px)',
              border: '2px solid rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '9rem',
              userSelect: 'none',
              boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
            }}>
              🦞

              {/* Floating badges */}
              {[
                { emoji: '🐟', label: 'Fresh Fish', top: '8%', left: '-8%', delay: '0s' },
                { emoji: '🦐', label: 'Prawns', top: '15%', right: '-10%', delay: '0.5s' },
                { emoji: '🦀', label: 'Crabs', bottom: '20%', left: '-12%', delay: '1s' },
                { emoji: '🐙', label: 'Squid', bottom: '10%', right: '-8%', delay: '0.25s' },
              ].map(({ emoji, label, ...pos }) => (
                <div key={label} style={{
                  position: 'absolute',
                  background: 'white',
                  borderRadius: 'var(--radius-lg)',
                  padding: '0.625rem 0.875rem',
                  boxShadow: 'var(--shadow-xl)',
                  display: 'flex', alignItems: 'center', gap: '0.375rem',
                  fontSize: '0.8125rem', fontWeight: 700,
                  color: 'var(--text-primary)',
                  animation: `float 3s ease-in-out infinite alternate`,
                  ...pos as any,
                }}>
                  <span>{emoji}</span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
