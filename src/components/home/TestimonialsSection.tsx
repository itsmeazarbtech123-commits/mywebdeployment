'use client'

import { Star } from 'lucide-react'

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    location: 'Mumbai',
    rating: 5,
    review: "Best seafood delivery in the city! The prawns were absolutely fresh and the cleaning service is top-notch. Will definitely order again.",
    avatar: '👩',
    product: 'Tiger Prawns',
  },
  {
    name: 'Rajesh Kumar',
    location: 'Pune',
    rating: 5,
    review: "Ordered Rohu fish for a family function. Delivered on time, cleaned exactly as requested. The quality was exceptional compared to the local market.",
    avatar: '👨',
    product: 'Fresh Rohu Fish',
  },
  {
    name: 'Ananya Nair',
    location: 'Mumbai',
    rating: 4,
    review: "Love the curry-cut option! Saves so much time in the kitchen. The crabs were alive and super fresh. Highly recommend OceanFresh!",
    avatar: '👩‍🦱',
    product: 'Mud Crabs',
  },
  {
    name: 'Mohammed Farooq',
    location: 'Thane',
    rating: 5,
    review: "Ordered lobster for the first time online and was skeptical. OceanFresh exceeded expectations – arrived fresh, properly packed and very tasty!",
    avatar: '👨‍🦲',
    product: 'Rock Lobster',
  },
  {
    name: 'Deepa Menon',
    location: 'Navi Mumbai',
    rating: 5,
    review: "The pomfret fish was so fresh it practically jumped off the plate. Delivery was early and the packaging was excellent. 10/10!",
    avatar: '👩‍🦰',
    product: 'Silver Pomfret',
  },
  {
    name: 'Sanjay Patil',
    location: 'Kalyan',
    rating: 4,
    review: "Great prices compared to the market and you save the hassle of bargaining. The squid was perfect for my calamari recipe. Cheers!",
    avatar: '🧔',
    product: 'Squid/Calamari',
  },
]

export function TestimonialsSection() {
  return (
    <section style={{
      padding: '5rem 0',
      background: 'linear-gradient(160deg, #0c4a6e 0%, #0e7490 100%)',
    }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="section-title" style={{ color: 'white' }}>What Our Customers Say</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: '0.5rem' }}>
            Trusted by 10,000+ seafood lovers across Mumbai &amp; beyond
          </p>
        </div>

        {/* Stats bar */}
        <div style={{
          display: 'flex', justifyContent: 'center', gap: '3rem',
          marginBottom: '3rem', flexWrap: 'wrap',
        }}>
          {[
            { value: '4.8/5', label: 'Average Rating' },
            { value: '10,000+', label: 'Happy Customers' },
            { value: '98%', label: 'Repeat Buyers' },
          ].map(({ value, label }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fbbf24' }}>{value}</div>
              <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Cards */}
        <div className="testimonials-grid">
          {TESTIMONIALS.map(({ name, location, rating, review, avatar, product }) => (
            <div
              key={name}
              style={{
                background: 'rgba(255,255,255,0.08)',
                backdropFilter: 'blur(12px)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid rgba(255,255,255,0.15)',
                padding: '1.5rem',
                transition: 'var(--transition)',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.14)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              }}
            >
              <div style={{ display: 'flex', gap: 2, marginBottom: '0.875rem' }}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={14} fill={i < rating ? '#fbbf24' : 'none'} stroke={i < rating ? '#fbbf24' : 'rgba(255,255,255,0.3)'} />
                ))}
              </div>

              <p style={{
                color: 'rgba(255,255,255,0.88)', fontSize: '0.875rem',
                lineHeight: 1.7, marginBottom: '1.25rem', fontStyle: 'italic',
              }}>
                &ldquo;{review}&rdquo;
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem',
                  }}>
                    {avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'white', fontSize: '0.875rem' }}>{name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.55)' }}>{location}</div>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 700,
                  background: 'rgba(6,182,212,0.25)',
                  border: '1px solid rgba(6,182,212,0.4)',
                  color: 'var(--primary-light)',
                  padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-full)',
                }}>
                  {product}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
