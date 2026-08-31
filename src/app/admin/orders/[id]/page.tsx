'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronLeft, ShoppingBag, MapPin, Clock, CreditCard,
  User, CheckCircle, AlertCircle, Save
} from 'lucide-react'
import toast from 'react-hot-toast'

interface OrderAdminDetail {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  subtotal: number
  discount: number
  cleaningCharge: number
  deliveryCharge: number
  tax: number
  grandTotal: number
  notes?: string
  cancelReason?: string
  createdAt: string
  updatedAt: string
  deliveryDate?: string
  customer: {
    id: string
    firstName: string
    lastName: string
    email?: string
    phone?: string
  }
  items: {
    id: string
    productName: string
    variantName?: string
    cleaningName?: string
    quantity: number
    unitPrice: number
    cleaningCharge: number
    totalPrice: number
  }[]
  address?: {
    label: string
    firstName: string
    lastName: string
    phone: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    pincode: string
  }
  deliverySlot?: {
    label: string
  }
  payment?: {
    method: string
    status: string
  }
  timeline: {
    id: string
    status: string
    note?: string
    createdAt: string
  }[]
}

const STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED']

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [order, setOrder] = useState<OrderAdminDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [newStatus, setNewStatus] = useState('')
  const [newPaymentStatus, setNewPaymentStatus] = useState('')
  const [timelineNote, setTimelineNote] = useState('')
  const [updating, setUpdating] = useState(false)

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${id}`)
      const data = await res.json()
      if (res.ok && data.data) {
        setOrder(data.data)
        setNewStatus(data.data.status)
        setNewPaymentStatus(data.data.paymentStatus)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrder()
  }, [id])

  const handleUpdate = async () => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          paymentStatus: newPaymentStatus,
          note: timelineNote || undefined,
        }),
      })
      if (res.ok) {
        toast.success('Order updated!')
        setTimelineNote('')
        fetchOrder()
      } else {
        toast.error('Failed to update')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 960 }}>
        <div className="skeleton" style={{ height: 36, width: 220, marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: 260, borderRadius: 'var(--radius-xl)' }} />
      </div>
    )
  }

  if (!order) {
    return (
      <div>
        <h2>Order not found</h2>
        <Link href="/admin/orders" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Orders
        </Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 960 }}>
      <Link
        href="/admin/orders"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.375rem',
          color: 'var(--text-muted)',
          fontSize: '0.875rem',
          marginBottom: '1.5rem',
        }}
      >
        <ChevronLeft size={16} /> Back to All Orders
      </Link>

      {/* Header */}
      <div
        style={{
          background: 'white',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border)',
          padding: '1.75rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Order Management
          </div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800 }}>{order.orderNumber}</h1>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Created {new Date(order.createdAt).toLocaleString('en-IN')}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>STATUS</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="form-input form-select"
              style={{ padding: '0.4rem 2rem 0.4rem 0.75rem', fontSize: '0.875rem', fontWeight: 700 }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>PAYMENT</label>
            <select
              value={newPaymentStatus}
              onChange={(e) => setNewPaymentStatus(e.target.value)}
              className="form-input form-select"
              style={{ padding: '0.4rem 2rem 0.4rem 0.75rem', fontSize: '0.875rem', fontWeight: 700 }}
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleUpdate}
            disabled={updating}
            className="btn btn-primary"
            style={{ marginTop: '1.1rem', display: 'inline-flex', gap: '0.375rem', alignItems: 'center' }}
          >
            <Save size={16} /> Save
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Main Left: Items & Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Items */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Ordered Items ({order.items.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {order.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: '0.875rem',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.productName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem' }}>
                      {item.variantName && <span>Size: {item.variantName}</span>}
                      {item.cleaningName && <span>Cut: {item.cleaningName}</span>}
                      <span>Qty: {item.quantity}</span>
                      <span>Unit: {formatPrice(item.unitPrice)}</span>
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--primary-dark)' }}>
                    {formatPrice(item.totalPrice)}
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.cleaningCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Cleaning Fee</span>
                  <span>+{formatPrice(order.cleaningCharge)}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--success)' }}>Discount</span>
                  <span style={{ color: 'var(--success)' }}>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Delivery</span>
                <span>{order.deliveryCharge === 0 ? 'FREE' : formatPrice(order.deliveryCharge)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', fontWeight: 800, fontSize: '1.1rem' }}>
                <span>Grand Total</span>
                <span style={{ color: 'var(--primary-dark)' }}>{formatPrice(order.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Timeline History */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Order Timeline</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {order.timeline.map((t) => (
                <div key={t.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.85rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', marginTop: 5 }} />
                  <div>
                    <span style={{ fontWeight: 700 }}>{t.status.replace(/_/g, ' ')}</span>
                    {t.note && <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>— {t.note}</span>}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(t.createdAt).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Right: Customer & Delivery Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Customer */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
              <User size={16} color="var(--primary)" /> Customer Info
            </h3>
            <div style={{ fontSize: '0.875rem', lineHeight: 1.5 }}>
              <div style={{ fontWeight: 700 }}>{order.customer.firstName} {order.customer.lastName}</div>
              {order.customer.email && <div style={{ color: 'var(--text-secondary)' }}>{order.customer.email}</div>}
              {order.customer.phone && <div style={{ color: 'var(--text-secondary)' }}>📞 {order.customer.phone}</div>}
            </div>
          </div>

          {/* Delivery Address */}
          {order.address && (
            <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
                <MapPin size={16} color="var(--primary)" /> Delivery Location
              </h3>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                <strong>{order.address.firstName} {order.address.lastName}</strong><br />
                {order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}<br />
                {order.address.city}, {order.address.state} – {order.address.pincode}<br />
                Phone: {order.address.phone}
              </div>
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div style={{ background: 'var(--warning-light)', borderRadius: 'var(--radius-xl)', padding: '1.25rem', border: '1px solid var(--warning)' }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#92400e', marginBottom: '0.25rem' }}>
                Customer Special Notes
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#92400e' }}>{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
