const STEPS = [
  {
    step: '01',
    emoji: '🛒',
    title: 'Browse & Select',
    desc: 'Choose from 50+ varieties of fresh seafood. Filter by type, price, or freshness.',
  },
  {
    step: '02',
    emoji: '✂️',
    title: 'Choose Cleaning',
    desc: 'Tell us how you want it – whole, curry cut, fry cut, or custom. We clean for free!',
  },
  {
    step: '03',
    emoji: '📍',
    title: 'Pick Delivery Slot',
    desc: 'Select your preferred delivery time slot. Same-day delivery available for morning orders.',
  },
  {
    step: '04',
    emoji: '🏠',
    title: 'Fresh to Your Door',
    desc: 'Your seafood is packed fresh and delivered on time. Track your order in real-time.',
  },
]

export function HowItWorks() {
  return (
    <section style={{ padding: '5rem 0' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">From ocean to your table in 4 simple steps</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1.5rem',
          position: 'relative',
        }}>
          {/* Connection line */}
          <div style={{
            position: 'absolute',
            top: 36,
            left: '12.5%',
            right: '12.5%',
            height: 2,
            background: 'linear-gradient(90deg, var(--primary-100), var(--primary), var(--primary-100))',
            zIndex: 0,
          }} />

          {STEPS.map(({ step, emoji, title, desc }, i) => (
            <div key={step} style={{
              textAlign: 'center',
              position: 'relative',
              zIndex: 1,
            }}>
              {/* Step circle */}
              <div style={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'white',
                border: '3px solid var(--primary)',
                margin: '0 auto 1.25rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.75rem',
                boxShadow: `0 0 0 6px var(--primary-50), var(--shadow-md)`,
                position: 'relative',
              }}>
                {emoji}
                <div style={{
                  position: 'absolute', top: -8, right: -8,
                  width: 22, height: 22, borderRadius: '50%',
                  background: 'var(--primary)', color: 'white',
                  fontSize: '0.625rem', fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {step}
                </div>
              </div>

              <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                {title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
