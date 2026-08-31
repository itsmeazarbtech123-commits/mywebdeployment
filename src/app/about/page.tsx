import { Metadata } from 'next'
import { Phone, Mail, MapPin, Clock, Fish, Shield, Truck, Star, Users, Award, Heart } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Us | OceanFresh – Premium Seafood Delivered Fresh',
  description:
    "Learn about OceanFresh – our story, mission, values, and the team behind Mumbai's freshest seafood delivery service. Sourced daily from the ocean to your kitchen.",
}

const STATS = [
  { value: '10,000+', label: 'Happy Customers' },
  { value: '50+', label: 'Seafood Varieties' },
  { value: '99%', label: 'Freshness Rate' },
  { value: '6 AM', label: 'Daily Sourcing Start' },
]

const VALUES = [
  {
    icon: Fish,
    title: 'Source-to-Table Freshness',
    desc: 'Every product is sourced directly from licensed fishermen and coastal markets. We inspect every batch before packing.',
  },
  {
    icon: Shield,
    title: 'Hygiene & Safety First',
    desc: 'Our packaging facility follows FSSAI food safety standards. Products are cleaned, chilled, and vacuum-packed before dispatch.',
  },
  {
    icon: Truck,
    title: 'Same-Day Delivery',
    desc: 'Order before 10 AM and receive your fresh catch the same day. Our cold-chain ensures quality from dock to doorstep.',
  },
  {
    icon: Star,
    title: 'Premium Quality Only',
    desc: "No compromises. If it doesn't meet our quality checks, it doesn't leave our facility. We stand by every order.",
  },
  {
    icon: Users,
    title: 'Community & Fishermen',
    desc: 'We partner directly with local fishing communities across the Konkan coast, ensuring fair pricing and sustainable sourcing.',
  },
  {
    icon: Heart,
    title: 'Customer Delight',
    desc: 'From easy ordering to quick resolutions — our support team is available daily from 6 AM to 10 PM to help you.',
  },
]

const JOURNEY = [
  { year: '2018', title: 'Founded in Mumbai', desc: 'OceanFresh started as a small fish delivery service in Bandra, serving 20 households a day.' },
  { year: '2020', title: 'Expanded City-Wide', desc: 'Expanded to cover all major Mumbai zones and launched our online ordering platform.' },
  { year: '2022', title: 'Cold Chain Upgrade', desc: 'Invested in state-of-the-art refrigerated logistics and our own packing terminal at Marine Drive.' },
  { year: '2024', title: '10,000+ Customers', desc: 'Crossed 10,000 happy customers and introduced premium combo packs, marinated, and ready-to-cook products.' },
  { year: '2025', title: 'Going Digital', desc: 'Launched our full-stack platform with live inventory, delivery slot booking, and real-time order tracking.' },
]

export default function AboutPage() {
  return (
    <div style={{ paddingBottom: '6rem' }}>

      {/* Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 60%, #0ea5e9 100%)',
          padding: '5rem 0 4rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.07) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 40%)',
        }} />
        <div className="container" style={{ position: 'relative' }}>
          <span
            style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.15)',
              color: 'white',
              padding: '0.35rem 1rem',
              borderRadius: 999,
              fontSize: '0.8rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '1rem',
              border: '1px solid rgba(255,255,255,0.25)',
            }}
          >
            Our Story
          </span>
          <h1 style={{ color: 'white', fontSize: '2.75rem', fontWeight: 900, marginBottom: '1rem', lineHeight: 1.2 }}>
            From the Ocean to Your Kitchen,<br />
            <span style={{ color: '#bae6fd' }}>Fresh Every Single Day</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', maxWidth: 580, margin: '0 auto 2rem' }}>
            OceanFresh is Mumbai&#39;s premium online seafood marketplace — built on trust, freshness, and a genuine love for great food.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/shop" className="btn btn-lg" style={{ background: 'white', color: 'var(--primary-dark)', fontWeight: 700 }}>
              Shop Now
            </Link>
            <Link href="/contact" className="btn btn-lg btn-outline" style={{ borderColor: 'rgba(255,255,255,0.5)', color: 'white' }}>
              Get in Touch
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                style={{
                  padding: '2rem 1.5rem',
                  textAlign: 'center',
                  borderRight: i < STATS.length - 1 ? '1px solid var(--border)' : 'none',
                }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)', marginBottom: '0.25rem' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 1040, paddingTop: '4rem' }}>

        {/* Mission */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center', marginBottom: '5rem' }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Our Mission</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.3 }}>
              Making Premium Seafood Accessible to Every Mumbai Home
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
              We believe every family deserves access to fresh, safe, and responsibly sourced seafood — without having to visit a crowded market at dawn.
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
              OceanFresh was born from a simple frustration: why is it so hard to get genuinely fresh fish delivered to your door? We solved that problem by building a direct sourcing network with Konkan coast fishermen, a cold-chain logistics system, and a platform that puts quality control first.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {['FSSAI Certified', 'ISO Quality', 'Direct Sourcing', 'Cold Chain'].map(tag => (
                <span key={tag} style={{
                  background: 'var(--primary-50)', color: 'var(--primary-dark)',
                  padding: '0.3rem 0.85rem', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600,
                }}>
                  &#10003; {tag}
                </span>
              ))}
            </div>
          </div>
          <div
            style={{
              background: 'linear-gradient(135deg, var(--primary-50) 0%, #e0f2fe 100%)',
              borderRadius: 'var(--radius-xl)',
              padding: '2.5rem',
              border: '1px solid var(--primary-100)',
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🌊</div>
            <blockquote style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary-dark)', lineHeight: 1.6, margin: 0 }}>
              &quot;We don&#39;t just deliver seafood. We deliver the freshness of the ocean, the trust of fishermen, and the care of family.&quot;
            </blockquote>
            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 800, fontSize: '1rem',
              }}>A</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Azar</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Founder, OceanFresh</div>
              </div>
            </div>
          </div>
        </div>

        {/* Values */}
        <div style={{ marginBottom: '5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>What We Stand For</span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Our Core Values</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                style={{
                  background: 'white', borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border)', padding: '1.75rem',
                }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: 'var(--radius-lg)',
                  background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1rem',
                }}>
                  <Icon size={22} color="var(--primary)" />
                </div>
                <h3 style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Journey Timeline */}
        <div style={{ marginBottom: '5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Our Journey</span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>How OceanFresh Grew</h2>
          </div>
          <div style={{ position: 'relative', paddingLeft: '2.5rem' }}>
            <div style={{
              position: 'absolute', left: 6, top: 0, bottom: 0,
              width: 2, background: 'linear-gradient(to bottom, var(--primary), var(--primary-100))',
            }} />
            {JOURNEY.map((item, i) => (
              <div key={item.year} style={{ display: 'flex', gap: '1.5rem', marginBottom: i < JOURNEY.length - 1 ? '2rem' : 0, position: 'relative' }}>
                <div style={{
                  position: 'absolute', left: -2.5 - 14, top: 6,
                  width: 14, height: 14, borderRadius: '50%',
                  background: 'var(--primary)', border: '3px solid white',
                  boxShadow: '0 0 0 2px var(--primary)',
                }} />
                <div style={{
                  background: 'white', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem', flex: 1,
                }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span style={{
                      background: 'var(--primary)', color: 'white',
                      padding: '0.15rem 0.6rem', borderRadius: 999,
                      fontSize: '0.75rem', fontWeight: 700,
                    }}>{item.year}</span>
                    <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{item.title}</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div style={{ marginBottom: '3rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Reach Us</span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Contact & Support</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              We&#39;re here to help — every day, from morning till night.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
            {/* Phone */}
            <div style={{
              background: 'white', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)', padding: '2rem', textAlign: 'center',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 'var(--radius-lg)',
                background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1rem',
              }}>
                <Phone size={24} color="var(--primary)" />
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.4rem' }}>Phone & WhatsApp Support</div>
              <a
                href="tel:+919704838456"
                style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '1.1rem', display: 'block', marginBottom: '0.3rem' }}
              >
                +91 9704838456
              </a>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <Clock size={13} />
                Daily 6:00 AM – 10:00 PM
              </div>
            </div>

            {/* Email */}
            <div style={{
              background: 'white', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)', padding: '2rem', textAlign: 'center',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 'var(--radius-lg)',
                background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1rem',
              }}>
                <Mail size={24} color="var(--primary)" />
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.4rem' }}>Email Inquiries</div>
              <a
                href="mailto:itsmeazar.btech123@gmail.com"
                style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.875rem', display: 'block', marginBottom: '0.3rem', wordBreak: 'break-all' }}
              >
                itsmeazar.btech123@gmail.com
              </a>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Response within 2 hours
              </div>
            </div>

            {/* Address */}
            <div style={{
              background: 'white', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)', padding: '2rem', textAlign: 'center',
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 'var(--radius-lg)',
                background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1rem',
              }}>
                <MapPin size={24} color="var(--primary)" />
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.4rem' }}>Central Packaging & Hub</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                OceanFresh Dock Terminal 4,<br />
                Marine Drive, Mumbai,<br />
                MH 400001
              </div>
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%)',
          borderRadius: 'var(--radius-xl)', padding: '3rem 2rem', textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🦐</div>
          <h2 style={{ color: 'white', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Ready to Taste the Difference?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1.5rem', fontSize: '1rem' }}>
            Order fresh seafood delivered straight to your door. Quality guaranteed.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/shop" className="btn btn-lg" style={{ background: 'white', color: 'var(--primary-dark)', fontWeight: 700 }}>
              Shop Fresh Seafood
            </Link>
            <Link href="/contact" className="btn btn-lg btn-outline" style={{ borderColor: 'rgba(255,255,255,0.5)', color: 'white' }}>
              Contact Us
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
