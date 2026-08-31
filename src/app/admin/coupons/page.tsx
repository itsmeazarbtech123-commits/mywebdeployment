'use client'

import { useEffect, useState } from 'react'
import { Tag, Plus, Trash2, Calendar, CheckCircle, Percent } from 'lucide-react'
import toast from 'react-hot-toast'

interface CouponItem {
  id: string
  code: string
  type: string
  discountValue: number
  minOrderAmount: number
  maxDiscount?: number
  usageLimit?: number
  usageCount: number
  expiresAt?: string
  isActive: boolean
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [code, setCode] = useState('')
  const [type, setType] = useState('PERCENTAGE')
  const [discountValue, setDiscountValue] = useState('')
  const [minOrderAmount, setMinOrderAmount] = useState('299')
  const [maxDiscount, setMaxDiscount] = useState('')
  const [usageLimit, setUsageLimit] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/coupons')
      const data = await res.json()
      if (res.ok && data.data) {
        setCoupons(data.data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          discountValue: parseFloat(discountValue) || 0,
          minOrderAmount: parseFloat(minOrderAmount) || 0,
          maxDiscount: maxDiscount ? parseFloat(maxDiscount) : undefined,
          usageLimit: usageLimit ? parseInt(usageLimit) : undefined,
          expiresAt: expiresAt || undefined,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Coupon created!')
        setShowAddModal(false)
        setCode('')
        setDiscountValue('')
        setMaxDiscount('')
        setUsageLimit('')
        setExpiresAt('')
        fetchCoupons()
      } else {
        toast.error(data.error || 'Failed to create')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, couponCode: string) => {
    if (!confirm(`Delete coupon "${couponCode}"?`)) return
    try {
      const res = await fetch(`/api/coupons?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Coupon deleted')
        fetchCoupons()
      } else {
        toast.error('Failed to delete')
      }
    } catch {
      toast.error('Could not delete coupon')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Tag size={22} color="var(--primary)" /> Coupons & Promotional Offers
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Manage discount codes, minimum order value thresholds, and expiry limits
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary btn-sm"
          style={{ display: 'inline-flex', gap: '0.375rem', alignItems: 'center' }}
        >
          <Plus size={16} /> Create Coupon
        </button>
      </div>

      {/* Coupons Table */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                {['Code', 'Discount', 'Min Order', 'Max Cap', 'Usage Count', 'Expiry', 'Actions'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '0.75rem 1rem',
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }, (_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }, (_, j) => (
                      <td key={j} style={{ padding: '1rem' }}>
                        <div className="skeleton" style={{ height: 16, width: 80 }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No coupons active
                  </td>
                </tr>
              ) : (
                coupons.map((c, i) => (
                  <tr key={c.id} style={{ borderBottom: i < coupons.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span
                        style={{
                          background: 'var(--primary-50)',
                          color: 'var(--primary-dark)',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          padding: '0.25rem 0.6rem',
                          borderRadius: 'var(--radius-md)',
                          fontFamily: 'monospace',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {c.code}
                      </span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700, fontSize: '0.9rem' }}>
                      {c.type === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem' }}>
                      ₹{c.minOrderAmount}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {c.maxDiscount ? `₹${c.maxDiscount}` : 'No cap'}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem' }}>
                      <strong>{c.usageCount}</strong> {c.usageLimit ? `/ ${c.usageLimit}` : 'times'}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never'}
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <button
                        onClick={() => handleDelete(c.id, c.code)}
                        className="btn btn-ghost btn-icon btn-sm"
                        style={{ color: 'var(--danger)' }}
                        title="Delete coupon"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              maxWidth: 480,
              width: '100%',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-xl)',
            }}
          >
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Create Promo Coupon</h3>
            <form onSubmit={handleAddCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Coupon Code *</label>
                  <input
                    required
                    className="form-input"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SEAFOOD25"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Discount Type *</label>
                  <select
                    className="form-input form-select"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Discount Value *</label>
                  <input
                    required
                    type="number"
                    step="any"
                    className="form-input"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder={type === 'PERCENTAGE' ? '20' : '100'}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Min Order (₹)</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    placeholder="299"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Max Discount Cap (₹)</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                    placeholder="e.g. 150"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Usage Limit (Times)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="e.g. 500"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 1 }}>
                  {saving ? 'Creating...' : 'Create Coupon'}
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-ghost">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
