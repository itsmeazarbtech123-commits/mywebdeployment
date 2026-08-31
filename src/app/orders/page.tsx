'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Package, ChevronRight, Clock } from 'lucide-react'

interface Order {
  id: string; orderNumber: string; status: string; paymentStatus: string
  grandTotal: number; createdAt: string; itemCount: number
}

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  PENDING:          { bg: '#fef3c7', color: '#92400e' },
  CONFIRMED:        { bg: '#dbeafe', color: '#1d4ed8' },
  PREPARING:        { bg: '#ede9fe', color: '#7c3aed' },
  PACKED:           { bg: '#d1fae5', color: '#065f46' },
  OUT_FOR_DELIVERY: { bg: '#fce7f3', color: '#be185d' },
  DELIVERED:        { bg: '#d1fae5', color: '#065f46' },
  CANCELLED:        { bg: '#fee2e2', color: '#991b1b' },
}

function formatPrice(n: number) { return '₹' + n.toLocaleString('en-IN') }

export default function OrdersPage() {
  const { data: session } = useSession()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) return
    fetch('/api/orders')
      .then(r => r.json())
      .then(data => { setOrders(data.orders ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [session])

  if (!session) {
    return (
      <div style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="container">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
          <h2 style={{ fontWeight: 800, marginBottom: '1rem' }}>Please sign in to view your orders</h2>
          <Link href="/login?callbackUrl=/orders" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem 0 4rem' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <Package size={24} color="var(--primary)" />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Orders</h1>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 16 }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
            <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>No orders yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Start exploring our fresh seafood collection!</p>
            <Link href="/shop" className="btn btn-primary">Shop Now</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orders.map(order => {
              const statusStyle = STATUS_COLORS[order.status] ?? STATUS_COLORS.PENDING
              return (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  style={{
                    background: 'white', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-xl)', padding: '1.25rem 1.5rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    transition: 'var(--transition)',
                    textDecoration: 'none', color: 'inherit',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary)'
                    ;(e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-md)'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                    ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.25rem' }}>
                      {order.orderNumber}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                      <Clock size={12} />
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      <span>·</span>
                      <span>{order.itemCount} item{order.itemCount !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div>
                      <div style={{ fontWeight: 800, color: 'var(--primary-dark)', fontSize: '1.0625rem', textAlign: 'right' }}>
                        {formatPrice(order.grandTotal)}
                      </div>
                    </div>

                    <span style={{
                      ...statusStyle,
                      padding: '0.3rem 0.75rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.75rem', fontWeight: 700,
                    }}>
                      {order.status.replace(/_/g, ' ')}
                    </span>

                    <ChevronRight size={18} color="var(--text-muted)" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
