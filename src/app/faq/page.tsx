import { HelpCircle, ChevronDown, Phone, Mail, Clock, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

export const metadata = {
  title: 'Frequently Asked Questions – OceanFresh',
  description: 'Learn about our fresh daily catch sourcing, cleaning and cutting options, delivery areas, and temperature-controlled packaging.',
}

const FAQS = [
  {
    q: 'How fresh is the seafood delivered by OceanFresh?',
    a: 'All our seafood is sourced every morning directly from coastal fishermen and auctions. It is cleaned, vacuum-packed in food-grade insulated packs with gel ice, and delivered to your doorstep within hours of catch—never chemically treated or frozen for weeks.',
  },
  {
    q: 'Can I choose how my fish or prawns are cleaned and cut?',
    a: 'Yes! For every product, you can select custom cleaning options: Whole (Uncleaned), Cleaned & Scaled, Curry Cut (6-8 pieces), Fry Cut (thin slices), Boneless Fillets, or Deveined & Butterfly Cut for prawns. Our expert butchers prepare each order precisely as chosen.',
  },
  {
    q: 'What are your delivery hours and slots?',
    a: 'We offer multiple convenient delivery slots throughout the day: 7:00 AM – 9:00 AM (Early Catch), 10:00 AM – 12:00 PM (Morning), 2:00 PM – 4:00 PM (Afternoon), 5:00 PM – 7:00 PM (Evening), and 8:00 PM – 9:30 PM (Dinner Express). Same-day delivery is available for orders placed before noon.',
  },
  {
    q: 'What is the delivery fee and minimum order value?',
    a: 'Standard delivery fee is ₹49 for orders below ₹499. Orders above ₹499 qualify for 100% FREE delivery across our serviceable delivery zones.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'We accept Cash on Delivery (COD), UPI (Google Pay, PhonePe, Paytm), Credit/Debit cards (Visa, MasterCard, RuPay), and Net Banking.',
  },
  {
    q: 'What if I am not satisfied with the quality of my catch?',
    a: 'We stand behind our 100% Freshness Guarantee. If you receive an item that does not meet our high freshness standards, notify us within 2 hours of delivery for an instant replacement or refund.',
  },
]

export default function FAQPage() {
  return (
    <div style={{ padding: '3rem 0 6rem' }}>
      <div className="container" style={{ maxWidth: 840 }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Help Center</span>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Frequently Asked Questions
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: 540, margin: '0 auto' }}>
            Everything you need to know about our daily fresh catch sourcing, hygiene standards, and doorstep deliveries.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="card"
              style={{
                padding: '1.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
              }}
            >
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span style={{ color: 'var(--primary)', fontWeight: 800 }}>Q.</span>
                <span>{faq.q}</span>
              </h3>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.7, paddingLeft: '1.5rem' }}>
                {faq.a}
              </p>
            </div>
          ))}
        </div>

        {/* Contact Support Banner */}
        <div
          style={{
            marginTop: '3.5rem',
            background: 'linear-gradient(135deg, var(--primary-50), white)',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid var(--primary-100)',
            padding: '2.5rem',
            textAlign: 'center',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Still have questions?</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Our customer care specialists are available 7 days a week from 6:00 AM to 10:00 PM.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <a href="tel:+919704838456" className="btn btn-primary" style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
              <Phone size={16} /> Call +91 9704838456
            </a>
            <Link href="/contact" className="btn btn-outline">
              Send us a Message
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
