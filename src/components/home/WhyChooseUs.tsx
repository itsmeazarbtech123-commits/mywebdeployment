'use client'

import { useState, useEffect } from 'react'
import { Shield, Truck, Clock, Award, Leaf, Phone } from 'lucide-react'

const FEATURES = [
  {
    icon: Leaf,
    title: '100% Fresh Catch',
    desc: 'All our seafood is sourced daily from local fishermen and reaches you within hours of being caught.',
    color: '#10b981',
    bg: '#d1fae5',
  },
  {
    icon: Truck,
    title: 'Same-Day Delivery',
    desc: 'Order before noon and receive your fresh seafood the same evening. We deliver 7 days a week.',
    color: '#0891b2',
    bg: '#cffafe',
  },
  {
    icon: Shield,
    title: 'Quality Guaranteed',
    desc: 'Every batch is quality-checked and hygienically handled. 100% refund if not satisfied.',
    color: '#8b5cf6',
    bg: '#ede9fe',
  },
  {
    icon: Award,
    title: 'Professionally Cleaned',
    desc: 'Choose your cleaning preference – whole, curry cut, fry cut – cleaned at no extra charge.',
    color: '#f59e0b',
    bg: '#fef3c7',
  },
  {
    icon: Clock,
    title: 'Real-Time Updates',
    desc: 'Track your order in real-time from packing to your doorstep with live status notifications.',
    color: '#ef4444',
    bg: '#fee2e2',
  },
  {
    icon: Phone,
    title: '24/7 Support',
    desc: 'Our customer care team is always available via call, WhatsApp, or chat to assist you.',
    color: '#0891b2',
    bg: '#e0f2fe',
  },
]

export function WhyChooseUs() {
  return (
    <section style={{
      padding: '5rem 0',
      background: 'linear-gradient(180deg, var(--bg-base) 0%, white 100%)',
    }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 className="section-title" style={{ fontSize: '2rem' }}>Why OceanFresh?</h2>
          <p className="section-subtitle" style={{ maxWidth: 520, margin: '0.5rem auto 0' }}>
            We're not just a seafood store. We're your trusted partner for the freshest catch from the ocean.
          </p>
        </div>

        <div className="why-choose-grid">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
            <div
              key={title}
              style={{
                background: 'white',
                border: '1.5px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
                padding: '1.75rem',
                transition: 'var(--transition)',
                cursor: 'default',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = color
                ;(e.currentTarget as HTMLElement).style.boxShadow = `0 8px 24px ${color}22`
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              }}
            >
              <div style={{
                width: 52, height: 52, borderRadius: 'var(--radius-lg)',
                background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1.125rem',
              }}>
                <Icon size={24} color={color} strokeWidth={2} />
              </div>
              <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                {title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
