'use client'

import Link from 'next/link'
import { Fish, Phone, Mail, MapPin, Instagram, Facebook, Twitter, Youtube } from 'lucide-react'

const QUICK_LINKS = [
  { label: 'Shop All', href: '/shop' },
  { label: 'Fresh Today', href: '/shop?filter=fresh' },
  { label: 'Bestsellers', href: '/shop?filter=bestseller' },
  { label: 'Deals & Offers', href: '/shop?filter=deals' },
  { label: 'Gift Vouchers', href: '/vouchers' },
]

const HELP_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Delivery Info', href: '/delivery' },
  { label: 'Return Policy', href: '/returns' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
]

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer style={{ background: 'var(--gray-900)', color: 'var(--gray-300)', marginTop: '5rem' }}>
      {/* Top band */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary-dark) 0%, #155e75 100%)',
        padding: '1.25rem 0',
      }}>
        <div className="container flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              🚚
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Free Delivery</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>On orders above ₹499</div>
            </div>
          </div>
          <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.2)' }} className="desktop-nav" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              🐟
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>100% Fresh</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>Daily sourced from the ocean</div>
            </div>
          </div>
          <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.2)' }} className="desktop-nav" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              ✂️
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Free Cleaning</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>Cut & cleaned as you like</div>
            </div>
          </div>
          <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.2)' }} className="desktop-nav" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              🔒
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Secure Payments</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>UPI, Card, COD accepted</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container" style={{ padding: '3.5rem 1.5rem 2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1.5fr',
          gap: '2.5rem',
        }}>
          {/* Brand */}
          <div>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{
                width: 36, height: 36,
                background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Fish size={20} color="white" />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'white' }}>OceanFresh</span>
            </Link>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, marginBottom: '1.25rem', color: 'var(--gray-400)' }}>
              Your trusted source for premium fresh seafood. We deliver the ocean's finest catch straight to your doorstep, cleaned and ready to cook.
            </p>
            <div style={{ display: 'flex', gap: '0.625rem' }}>
              {[
                { icon: Instagram, label: 'Instagram', href: '#' },
                { icon: Facebook, label: 'Facebook', href: '#' },
                { icon: Twitter, label: 'Twitter', href: '#' },
                { icon: Youtube, label: 'YouTube', href: '#' },
              ].map(({ icon: Icon, label, href }) => (
                <a key={label} href={href} aria-label={label}
                  style={{
                    width: 36, height: 36, borderRadius: 'var(--radius-md)',
                    background: 'rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--gray-400)', transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--primary)'; (e.currentTarget as HTMLElement).style.color = 'white' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLElement).style.color = 'var(--gray-400)' }}
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '1rem', fontSize: '0.9375rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {QUICK_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} style={{ fontSize: '0.875rem', color: 'var(--gray-400)', transition: 'var(--transition)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--primary-light)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--gray-400)' }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '1rem', fontSize: '0.9375rem' }}>Help & Info</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {HELP_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} style={{ fontSize: '0.875rem', color: 'var(--gray-400)', transition: 'var(--transition)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--primary-light)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--gray-400)' }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: '1rem', fontSize: '0.9375rem' }}>Contact Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { icon: Phone, text: '+91 9704838456', href: 'tel:+919704838456' },
                { icon: Mail, text: 'itsmeazar.btech123@gmail.com', href: 'mailto:itsmeazar.btech123@gmail.com' },
                { icon: MapPin, text: 'Marine Drive, Mumbai, Maharashtra 400001', href: '#' },
              ].map(({ icon: Icon, text, href }) => (
                <a key={text} href={href}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '0.625rem',
                    fontSize: '0.875rem', color: 'var(--gray-400)', transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--primary-light)' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--gray-400)' }}
                >
                  <Icon size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{text}</span>
                </a>
              ))}
            </div>

            {/* Newsletter */}
            <div style={{ marginTop: '1.5rem' }}>
              <h5 style={{ color: 'white', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.625rem' }}>
                Subscribe for offers
              </h5>
              <form style={{ display: 'flex', gap: '0.375rem' }}
                onSubmit={e => { e.preventDefault(); alert('Subscribed! (Demo)') }}>
                <input
                  type="email"
                  placeholder="Your email"
                  className="form-input"
                  style={{
                    flex: 1, background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'white', fontSize: '0.8125rem',
                    padding: '0.5rem 0.75rem',
                  }}
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                  Go
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '1.25rem 1.5rem',
      }}>
        <div className="container flex-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
            © {year} OceanFresh. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--gray-500)' }}>
            <span>🔒 SSL Secured</span>
            <span>|</span>
            <span>🇮🇳 Made in India</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
