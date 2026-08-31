'use client'

import { useState } from 'react'
import { Settings, Save, Shield, Store, Bell, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminSettingsPage() {
  const [storeName, setStoreName] = useState('OceanFresh Seafood Co.')
  const [supportEmail, setSupportEmail] = useState('support@oceanfresh.com')
  const [supportPhone, setSupportPhone] = useState('+91 98765 43210')
  const [currency, setCurrency] = useState('INR (₹)')
  const [minOrder, setMinOrder] = useState('299')
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState('499')
  const [taxPercent, setTaxPercent] = useState('5')
  const [autoApproveReviews, setAutoApproveReviews] = useState(false)
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success('Store configuration saved!')
    }, 600)
  }

  return (
    <div style={{ maxWidth: 840 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Settings size={22} color="var(--primary)" /> Store Configuration & Settings
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
          Manage global store variables, tax rates, checkout thresholds, and support contacts
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Business Info */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Store size={18} color="var(--primary)" /> Brand & Contact Details
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Store Public Name</label>
              <input
                className="form-input"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Support Email</label>
              <input
                type="email"
                className="form-input"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Customer Support Hotline</label>
              <input
                className="form-input"
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Primary Currency</label>
              <input
                disabled
                className="form-input"
                value={currency}
              />
            </div>
          </div>
        </div>

        {/* Order & Checkout Rules */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Checkout & Order Policies</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Minimum Order Value (₹)</label>
              <input
                type="number"
                className="form-input"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Free Delivery Minimum (₹)</label>
              <input
                type="number"
                className="form-input"
                value={freeDeliveryThreshold}
                onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">GST / Tax Percent (%)</label>
              <input
                type="number"
                className="form-input"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Moderation & System Flags */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Shield size={18} color="var(--primary)" /> Store Operations
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={autoApproveReviews}
                onChange={(e) => setAutoApproveReviews(e.target.checked)}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Auto-Approve Verified Buyer Reviews</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Publish reviews automatically if the buyer has completed an order</div>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Maintenance Mode</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Disable checkout while preserving browsing access</div>
              </div>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary btn-lg"
          style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center', alignSelf: 'flex-start' }}
        >
          <Save size={18} />
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </form>
    </div>
  )
}
