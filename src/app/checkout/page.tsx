'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useCart } from '@/context/CartContext'
import Link from 'next/link'
import { Check, ChevronRight, MapPin, Clock, CreditCard, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'

type Step = 'address' | 'delivery' | 'payment' | 'review'

interface Address {
  id: string; label: string; firstName: string; lastName: string
  phone: string; addressLine1: string; addressLine2?: string
  city: string; state: string; pincode: string; isDefault: boolean
}

interface DeliverySlot {
  id: string; label: string; startTime: string; endTime: string; isSameDay: boolean
}

function formatPrice(n: number) { return '₹' + n.toLocaleString('en-IN') }

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
  { key: 'address', label: 'Address', icon: MapPin },
  { key: 'delivery', label: 'Delivery', icon: Clock },
  { key: 'payment', label: 'Payment', icon: CreditCard },
  { key: 'review', label: 'Review', icon: ShoppingBag },
]

export default function CheckoutPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { items, subtotal, couponCode, couponDiscount, clearCart } = useCart()

  const [step, setStep] = useState<Step>('address')
  const [addresses, setAddresses] = useState<Address[]>([])
  const [slots, setSlots] = useState<DeliverySlot[]>([])
  const [selectedAddress, setSelectedAddress] = useState<string>()
  const [selectedSlot, setSelectedSlot] = useState<string>()
  const [deliveryDate, setDeliveryDate] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'UPI' | 'CARD'>('CASH_ON_DELIVERY')
  const [notes, setNotes] = useState('')
  const [placing, setPlacing] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [newAddress, setNewAddress] = useState({
    label: 'Home', firstName: '', lastName: '', phone: '',
    addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', isDefault: false,
  })

  const deliveryCharge = subtotal >= 499 ? 0 : 49
  const grandTotal = subtotal - couponDiscount + deliveryCharge

  useEffect(() => {
    if (!session) return
    fetch('/api/addresses').then(r => r.json()).then(d => {
      setAddresses(d.addresses ?? [])
      const def = d.addresses?.find((a: Address) => a.isDefault)
      if (def) setSelectedAddress(def.id)
    })
    fetch('/api/delivery/slots').then(r => r.json()).then(d => setSlots(d.slots ?? []))
  }, [session])

  if (!session) {
    return (
      <div style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontWeight: 800, marginBottom: '1rem' }}>Please sign in to checkout</h2>
          <Link href="/login?callbackUrl=/checkout" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="container">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
          <h2 style={{ fontWeight: 800, marginBottom: '0.5rem' }}>Your cart is empty</h2>
          <Link href="/shop" className="btn btn-primary" style={{ marginTop: '1rem' }}>Shop Now</Link>
        </div>
      </div>
    )
  }

  const stepIndex = STEPS.findIndex(s => s.key === step)

  const saveAddress = async () => {
    const res = await fetch('/api/addresses', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAddress),
    })
    if (res.ok) {
      const d = await res.json()
      setAddresses(prev => [...prev, d.address])
      setSelectedAddress(d.address.id)
      setShowAddressForm(false)
      toast.success('Address saved!')
    } else {
      toast.error('Failed to save address')
    }
  }

  const placeOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return }
    setPlacing(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId: selectedAddress,
          deliverySlotId: selectedSlot,
          deliveryDate: deliveryDate || undefined,
          paymentMethod,
          notes: notes || undefined,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        clearCart()
        toast.success('Order placed successfully! 🎉')
        router.push(`/orders/${data.order.id}`)
      } else {
        toast.error(data.error ?? 'Failed to place order')
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div style={{ padding: '2rem 0 4rem', background: 'var(--bg-base)', minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: 960 }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>Checkout</h1>

        {/* Step Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2.5rem' }}>
          {STEPS.map(({ key, label, icon: Icon }, i) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: i < stepIndex ? 'var(--success)' : i === stepIndex ? 'var(--primary)' : 'var(--gray-200)',
                  color: i <= stepIndex ? 'white' : 'var(--gray-400)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'var(--transition)',
                }}>
                  {i < stepIndex ? <Check size={16} /> : <Icon size={16} />}
                </div>
                <span style={{
                  fontWeight: 600, fontSize: '0.875rem',
                  color: i === stepIndex ? 'var(--primary)' : i < stepIndex ? 'var(--success)' : 'var(--text-muted)',
                }}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 2, background: i < stepIndex ? 'var(--success)' : 'var(--border)', margin: '0 0.75rem', transition: 'var(--transition)' }} />
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>
          {/* Main steps */}
          <div className="card" style={{ padding: '1.75rem' }}>
            {/* STEP 1: Address */}
            {step === 'address' && (
              <div>
                <h2 style={{ fontWeight: 800, marginBottom: '1.25rem', fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={18} color="var(--primary)" /> Delivery Address
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                  {addresses.map(addr => (
                    <label key={addr.id} style={{
                      display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                      padding: '1rem', borderRadius: 'var(--radius-lg)',
                      border: `2px solid ${selectedAddress === addr.id ? 'var(--primary)' : 'var(--border)'}`,
                      background: selectedAddress === addr.id ? 'var(--primary-50)' : 'white',
                      cursor: 'pointer', transition: 'var(--transition)',
                    }}>
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddress === addr.id}
                        onChange={() => setSelectedAddress(addr.id)}
                        style={{ marginTop: 3 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                          {addr.label} — {addr.firstName} {addr.lastName}
                          {addr.isDefault && <span className="badge badge-primary" style={{ marginLeft: '0.5rem' }}>Default</span>}
                        </div>
                        <div style={{ fontSize: '0.8375rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                          {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}, {addr.state} – {addr.pincode}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>📞 {addr.phone}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {showAddressForm ? (
                  <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', border: '1px solid var(--border)' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '1rem' }}>New Address</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      {[
                        { key: 'firstName', label: 'First Name', required: true },
                        { key: 'lastName', label: 'Last Name', required: true },
                        { key: 'phone', label: 'Phone', required: true },
                        { key: 'pincode', label: 'Pincode', required: true },
                        { key: 'addressLine1', label: 'Address Line 1', required: true },
                        { key: 'addressLine2', label: 'Address Line 2 (optional)', required: false },
                        { key: 'city', label: 'City', required: true },
                        { key: 'state', label: 'State', required: true },
                      ].map(({ key, label, required }) => (
                        <div key={key} className="form-group">
                          <label className="form-label">{label}</label>
                          <input
                            className="form-input"
                            value={(newAddress as any)[key]}
                            onChange={e => setNewAddress(p => ({ ...p, [key]: e.target.value }))}
                            required={required}
                            style={{ fontSize: '0.875rem' }}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                      <button onClick={saveAddress} className="btn btn-primary btn-sm">Save Address</button>
                      <button onClick={() => setShowAddressForm(false)} className="btn btn-ghost btn-sm">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="btn btn-outline btn-sm"
                    style={{ marginBottom: '1.5rem' }}
                  >
                    + Add New Address
                  </button>
                )}

                <button
                  onClick={() => selectedAddress && setStep('delivery')}
                  disabled={!selectedAddress}
                  className="btn btn-primary"
                  style={{ marginTop: '0.5rem' }}
                >
                  Continue to Delivery <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* STEP 2: Delivery */}
            {step === 'delivery' && (
              <div>
                <h2 style={{ fontWeight: 800, marginBottom: '1.25rem', fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} color="var(--primary)" /> Delivery Slot
                </h2>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Preferred Delivery Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={deliveryDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setDeliveryDate(e.target.value)}
                    style={{ maxWidth: 200 }}
                  />
                </div>

                {slots.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.5rem' }}>
                    {slots.map(slot => (
                      <label key={slot.id} style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                        padding: '0.875rem 1rem', borderRadius: 'var(--radius-lg)',
                        border: `2px solid ${selectedSlot === slot.id ? 'var(--primary)' : 'var(--border)'}`,
                        background: selectedSlot === slot.id ? 'var(--primary-50)' : 'white',
                        cursor: 'pointer', transition: 'var(--transition)',
                      }}>
                        <input
                          type="radio"
                          name="slot"
                          value={slot.id}
                          checked={selectedSlot === slot.id}
                          onChange={() => setSelectedSlot(slot.id)}
                        />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{slot.label}</div>
                          {slot.isSameDay && <div style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>⚡ Same Day Delivery Available</div>}
                        </div>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    No slots configured yet. You can proceed without selecting a slot.
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setStep('address')} className="btn btn-ghost">← Back</button>
                  <button onClick={() => setStep('payment')} className="btn btn-primary">
                    Continue to Payment <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Payment */}
            {step === 'payment' && (
              <div>
                <h2 style={{ fontWeight: 800, marginBottom: '1.25rem', fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CreditCard size={18} color="var(--primary)" /> Payment Method
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  {[
                    { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', desc: 'Pay when your order arrives', emoji: '💵' },
                    { value: 'UPI', label: 'UPI / QR Code', desc: 'GPay, PhonePe, Paytm & more', emoji: '📱' },
                    { value: 'CARD', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, Rupay', emoji: '💳' },
                  ].map(({ value, label, desc, emoji }) => (
                    <label key={value} style={{
                      display: 'flex', alignItems: 'center', gap: '0.875rem',
                      padding: '1rem 1.125rem', borderRadius: 'var(--radius-lg)',
                      border: `2px solid ${paymentMethod === value ? 'var(--primary)' : 'var(--border)'}`,
                      background: paymentMethod === value ? 'var(--primary-50)' : 'white',
                      cursor: 'pointer', transition: 'var(--transition)',
                    }}>
                      <input
                        type="radio"
                        name="payment"
                        value={value}
                        checked={paymentMethod === value}
                        onChange={() => setPaymentMethod(value as any)}
                      />
                      <div style={{ fontSize: '1.375rem' }}>{emoji}</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{label}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {paymentMethod !== 'CASH_ON_DELIVERY' && (
                  <div style={{ padding: '1rem', background: 'var(--warning-light)', borderRadius: 'var(--radius-lg)', marginBottom: '1.25rem', fontSize: '0.875rem', color: '#92400e' }}>
                    ⚠️ Online payment integration coming soon. For now, please use Cash on Delivery.
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">Special Instructions (optional)</label>
                  <textarea
                    className="form-input form-textarea"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Any special instructions for your order or delivery..."
                    style={{ minHeight: 80 }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setStep('delivery')} className="btn btn-ghost">← Back</button>
                  <button onClick={() => setStep('review')} className="btn btn-primary">
                    Review Order <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Review */}
            {step === 'review' && (
              <div>
                <h2 style={{ fontWeight: 800, marginBottom: '1.25rem', fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShoppingBag size={18} color="var(--primary)" /> Review Your Order
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.5rem' }}>
                  {items.map(item => {
                    const price = item.variant?.price ?? item.product.basePrice
                    const cleaning = item.cleaningOption?.additionalCost ?? 0
                    const img = item.product.images?.find(i => i.isPrimary) ?? item.product.images?.[0]
                    return (
                      <div key={item.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.75rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)' }}>
                        <div style={{ width: 52, height: 52, borderRadius: 8, overflow: 'hidden', background: 'white', flexShrink: 0 }}>
                          {img ? <img src={img.url} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🐟</div>}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{item.product.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {item.quantity} × {formatPrice(price + cleaning)}{item.variant ? ` (${item.variant.name})` : ''}{item.cleaningOption ? ` + ${item.cleaningOption.name}` : ''}
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--primary-dark)' }}>
                          {formatPrice((price + cleaning) * item.quantity)}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setStep('payment')} className="btn btn-ghost">← Back</button>
                  <button
                    onClick={placeOrder}
                    disabled={placing}
                    className="btn btn-primary btn-lg"
                    style={{ flex: 1 }}
                  >
                    {placing ? <><span className="spinner" /> Placing Order...</> : `🎉 Place Order • ${formatPrice(grandTotal)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div style={{ position: 'sticky', top: 'calc(var(--nav-height) + 1rem)' }}>
            <div className="card" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>Order Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {[
                  { label: `Subtotal (${items.length} items)`, value: formatPrice(subtotal) },
                  { label: 'Delivery', value: deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge) },
                  ...(couponDiscount > 0 ? [{ label: `Coupon (${couponCode})`, value: `-${formatPrice(couponDiscount)}`, green: true }] : []),
                ].map(({ label, value, green }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontWeight: 600, color: green ? 'var(--success)' : 'inherit' }}>{value}</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 800, fontSize: '1rem' }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: '1.125rem', color: 'var(--primary-dark)' }}>{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
