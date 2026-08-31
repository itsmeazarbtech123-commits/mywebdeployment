'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import {
  Package, ChevronLeft, Clock, MapPin, CreditCard,
  CheckCircle2, AlertCircle, RefreshCw, XCircle, Truck, Check
} from 'lucide-react'
import toast from 'react-hot-toast'

interface OrderDetail {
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
  items: {
    id: string
    productName: string
    variantName?: string
    cleaningName?: string
    quantity: number
    unitPrice: number
    cleaningCharge: number
    totalPrice: number
    product?: {
      slug: string
      images?: { url: string }[]
    }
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

const ORDER_STEPS = [
  { key: 'PENDING', label: 'Placed' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
]

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: session } = useSession()
  const router = useRouter()
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${id}`)
      const data = await res.json()
      if (res.ok && data.data) {
        setOrder(data.data)
      } else {
        toast.error(data.error || 'Failed to load order')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session) fetchOrder()
  }, [session, id])

  const handleCancelOrder = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return
    setCancelling(true)
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED', cancelReason: 'Customer requested cancellation' }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Order cancelled successfully')
        fetchOrder()
      } else {
        toast.error(data.error || 'Could not cancel order')
      }
    } catch {
      toast.error('Failed to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', maxWidth: 840 }}>
        <div className="skeleton" style={{ height: 36, width: 200, marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: 180, borderRadius: 'var(--radius-xl)', marginBottom: '1.5rem' }} />
        <div className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-xl)' }} />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Order not found</h2>
        <Link href="/orders" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Orders
        </Link>
      </div>
    )
  }

  const isCancelled = order.status === 'CANCELLED'
  const currentStepIndex = ORDER_STEPS.findIndex((s) => s.key === order.status)
  const canCancel = ['PENDING', 'CONFIRMED'].includes(order.status)

  return (
    <div style={{ padding: '2.5rem 0 5rem', background: 'var(--bg-base)', minHeight: '85vh' }}>
      <div className="container" style={{ maxWidth: 860 }}>
        <Link
          href="/orders"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            color: 'var(--text-muted)',
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
          }}
        >
          <ChevronLeft size={16} /> Back to My Orders
        </Link>

        {/* Header Banner */}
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
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
              Order Reference
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {order.orderNumber}
            </h1>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <span
              style={{
                padding: '0.4rem 1rem',
                borderRadius: 'var(--radius-full)',
                fontWeight: 700,
                fontSize: '0.875rem',
                background: isCancelled ? 'var(--danger-light)' : 'var(--primary-50)',
                color: isCancelled ? 'var(--danger)' : 'var(--primary-dark)',
              }}
            >
              {isCancelled ? 'Cancelled' : order.status.replace(/_/g, ' ')}
            </span>
            {canCancel && (
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="btn btn-outline btn-sm"
                style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Tracker Progress */}
        {!isCancelled && (
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border)',
              padding: '1.75rem',
              marginBottom: '1.5rem',
            }}
          >
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Order Status Tracker</h3>
            <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
              {ORDER_STEPS.map((s, idx) => {
                const isPassed = idx <= currentStepIndex
                const isCurrent = idx === currentStepIndex
                return (
                  <div key={s.key} style={{ flex: idx < ORDER_STEPS.length - 1 ? 1 : 'none', display: 'flex', alignItems: 'center', position: 'relative' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: isPassed ? 'var(--primary)' : 'var(--gray-200)',
                          color: isPassed ? 'white' : 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          boxShadow: isCurrent ? '0 0 0 4px var(--primary-100)' : 'none',
                        }}
                      >
                        {isPassed ? <Check size={16} /> : idx + 1}
                      </div>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: isCurrent ? 700 : 500,
                          color: isCurrent ? 'var(--primary)' : 'var(--text-secondary)',
                          marginTop: '0.5rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {s.label}
                      </span>
                    </div>
                    {idx < ORDER_STEPS.length - 1 && (
                      <div
                        style={{
                          flex: 1,
                          height: 3,
                          background: idx < currentStepIndex ? 'var(--primary)' : 'var(--gray-200)',
                          margin: '0 0.5rem',
                          transform: 'translateY(-12px)',
                        }}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Order Details Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
          {/* Items List */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Items in Order ({order.items.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {order.items.map((item) => {
                const img = item.product?.images?.[0]?.url
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'center',
                      paddingBottom: '1rem',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--gray-50)',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      {img ? (
                        <img src={img} alt={item.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                          🐟
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                        {item.productName}
                      </h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {item.variantName && <span>Size: {item.variantName}</span>}
                        {item.cleaningName && <span>Cut: {item.cleaningName}</span>}
                        <span>Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--primary-dark)' }}>
                      {formatPrice(item.totalPrice)}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Delivery Info */}
            <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {order.address && (
                <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <MapPin size={15} color="var(--primary)" /> Delivery Address
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    <strong>{order.address.firstName} {order.address.lastName}</strong><br />
                    {order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}<br />
                    {order.address.city}, {order.address.state} – {order.address.pincode}<br />
                    Phone: {order.address.phone}
                  </div>
                </div>
              )}

              <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  <Clock size={15} color="var(--primary)" /> Delivery Slot
                </div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {order.deliveryDate ? (
                    <div>Date: {new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  ) : null}
                  <div>Slot: {order.deliverySlot?.label || 'Standard Delivery'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment & Price Summary */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Payment Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Item Subtotal</span>
                <span style={{ fontWeight: 600 }}>{formatPrice(order.subtotal)}</span>
              </div>
              {order.cleaningCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Cleaning Charges</span>
                  <span style={{ fontWeight: 600 }}>+{formatPrice(order.cleaningCharge)}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--success)' }}>Discount</span>
                  <span style={{ fontWeight: 600, color: 'var(--success)' }}>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Delivery Fee</span>
                <span style={{ fontWeight: 600 }}>{order.deliveryCharge === 0 ? 'FREE' : formatPrice(order.deliveryCharge)}</span>
              </div>
              {order.tax > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Estimated Tax</span>
                  <span style={{ fontWeight: 600 }}>{formatPrice(order.tax)}</span>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <span style={{ fontWeight: 800, fontSize: '1rem' }}>Total Paid</span>
              <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary-dark)' }}>{formatPrice(order.grandTotal)}</span>
            </div>

            <div style={{ padding: '0.75rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem' }}>
              <div style={{ color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Payment Method:</div>
              <div style={{ fontWeight: 700 }}>
                {order.payment?.method === 'CASH_ON_DELIVERY' ? '💵 Cash on Delivery' : order.payment?.method || 'Standard'}
              </div>
              <div style={{ color: 'var(--text-muted)', marginTop: '0.4rem' }}>Payment Status:</div>
              <div style={{ fontWeight: 700, color: order.paymentStatus === 'PAID' ? 'var(--success)' : 'var(--text-primary)' }}>
                {order.paymentStatus}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
