'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Trash2, Plus, Minus, Tag, X, ArrowRight } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useState } from 'react'
import { useSession } from 'next-auth/react'

function formatPrice(n: number) { return '₹' + n.toLocaleString('en-IN') }

export default function CartPage() {
  const { data: session } = useSession()
  const { items, itemCount, subtotal, couponCode, couponDiscount, loading, updateItem, removeItem, applyCoupon, removeCoupon } = useCart()
  const [couponInput, setCouponInput] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const router = useRouter()

  const deliveryCharge = subtotal >= 499 ? 0 : 49
  const total = subtotal - couponDiscount + deliveryCharge

  const handleCoupon = async () => {
    setCouponLoading(true)
    await applyCoupon(couponInput.trim().toUpperCase())
    setCouponLoading(false)
    setCouponInput('')
  }



  if (loading) {
    return (
      <div className="container" style={{ padding: '2rem 0' }}>
        <div className="skeleton" style={{ height: 36, width: 180, marginBottom: '2rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
          </div>
          <div className="skeleton" style={{ height: 300, borderRadius: 16 }} />
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: 400, margin: '0 auto' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛒</div>
            <h2 style={{ fontWeight: 800, marginBottom: '0.5rem' }}>Your cart is empty</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Looks like you haven't added any seafood yet. Start shopping!
            </p>
            <Link href="/shop" className="btn btn-primary">Browse Products</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem 0 4rem' }}>
      <div className="container">
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <ShoppingCart size={24} color="var(--primary)" />
          Shopping Cart
          <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {items.map(item => {
              const price = item.variant?.price ?? item.product.basePrice
              const cleaning = item.cleaningOption?.additionalCost ?? 0
              const lineTotal = (price + cleaning) * item.quantity
              const img = item.product.images?.find(i => i.isPrimary) ?? item.product.images?.[0]

              return (
                <div key={item.id} style={{
                  background: 'white', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-xl)', padding: '1.25rem',
                  display: 'flex', gap: '1rem', alignItems: 'center',
                }}>
                  {/* Image */}
                  <Link href={`/product/${item.product.slug}`} style={{ flexShrink: 0 }}>
                    <div style={{
                      width: 90, height: 90, borderRadius: 'var(--radius-lg)',
                      overflow: 'hidden', background: 'var(--gray-50)',
                    }}>
                      {img ? (
                        <img src={img.url} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>🐟</div>
                      )}
                    </div>
                  </Link>

                  {/* Details */}
                  <div style={{ flex: 1 }}>
                    <Link href={`/product/${item.product.slug}`}>
                      <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>{item.product.name}</h3>
                    </Link>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {item.variant && <span>Size: {item.variant.name}</span>}
                      {item.cleaningOption && <span>• {item.cleaningOption.name} (+{formatPrice(cleaning)})</span>}
                      <span>• {formatPrice(price)}/{item.product.unit}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      {/* Quantity */}
                      <div style={{
                        display: 'flex', alignItems: 'center',
                        border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden',
                      }}>
                        <button
                          onClick={() => item.quantity > 1 ? updateItem(item.id, item.quantity - 1) : removeItem(item.id)}
                          style={{ padding: '0.375rem 0.625rem', background: 'var(--gray-50)', border: 'none', cursor: 'pointer' }}
                        >
                          {item.quantity <= 1 ? <Trash2 size={13} color="var(--danger)" /> : <Minus size={13} />}
                        </button>
                        <span style={{ padding: '0.375rem 0.75rem', fontWeight: 700, fontSize: '0.875rem' }}>{item.quantity}</span>
                        <button
                          onClick={() => updateItem(item.id, item.quantity + 1)}
                          style={{ padding: '0.375rem 0.625rem', background: 'var(--gray-50)', border: 'none', cursor: 'pointer' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.0625rem', color: 'var(--primary-dark)' }}>{formatPrice(lineTotal)}</span>
                        <button
                          onClick={() => removeItem(item.id)}
                          style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
                          aria-label="Remove"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Summary */}
          <div style={{ position: 'sticky', top: 'calc(var(--nav-height) + 1rem)' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontWeight: 800, marginBottom: '1.25rem', fontSize: '1.125rem' }}>Order Summary</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Subtotal', value: formatPrice(subtotal) },
                  { label: 'Delivery', value: deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge) },
                  ...(couponDiscount > 0 ? [{ label: `Coupon (${couponCode})`, value: `-${formatPrice(couponDiscount)}`, isGreen: true }] : []),
                ].map(({ label, value, isGreen }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontWeight: 600, color: isGreen ? 'var(--success)' : 'var(--text-primary)' }}>{value}</span>
                  </div>
                ))}
              </div>

              {subtotal < 499 && (
                <div style={{
                  background: 'var(--warning-light)', borderRadius: 'var(--radius-md)',
                  padding: '0.625rem 0.875rem', fontSize: '0.8125rem', color: '#92400e',
                  marginBottom: '1rem',
                }}>
                  Add {formatPrice(499 - subtotal)} more for free delivery!
                </div>
              )}

              {/* Coupon */}
              <div style={{ marginBottom: '1.25rem' }}>
                {couponCode ? (
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: 'var(--success-light)', borderRadius: 'var(--radius-md)',
                    padding: '0.625rem 0.875rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#065f46' }}>
                      <Tag size={14} />
                      <span style={{ fontWeight: 700 }}>{couponCode}</span>
                      <span>applied!</span>
                    </div>
                    <button onClick={removeCoupon} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#065f46' }}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      className="form-input"
                      style={{ flex: 1, fontSize: '0.875rem', padding: '0.5rem 0.75rem' }}
                      onKeyDown={e => e.key === 'Enter' && handleCoupon()}
                    />
                    <button
                      onClick={handleCoupon}
                      disabled={!couponInput.trim() || couponLoading}
                      className="btn btn-outline btn-sm"
                    >
                      {couponLoading ? <span className="spinner spinner-primary" style={{ width: 14, height: 14 }} /> : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              <div style={{ height: 1, background: 'var(--border)', margin: '1rem 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <span style={{ fontWeight: 800, fontSize: '1.0625rem' }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary-dark)' }}>{formatPrice(total)}</span>
              </div>

              <Link href="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', gap: '0.5rem' }}>
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

              <Link href="/shop" style={{ display: 'block', textAlign: 'center', marginTop: '0.875rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                ← Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
