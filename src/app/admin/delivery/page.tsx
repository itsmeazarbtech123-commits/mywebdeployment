'use client'

import { useEffect, useState } from 'react'
import { Truck, Plus, Trash2, MapPin, Clock, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface DeliveryArea {
  id: string
  name: string
  pincode: string
  city: string
  state: string
  deliveryCharge: number
  freeDeliveryMin?: number
}

interface DeliverySlot {
  id: string
  label: string
  startTime: string
  endTime: string
  isSameDay: boolean
}

export default function AdminDeliveryPage() {
  const [areas, setAreas] = useState<DeliveryArea[]>([])
  const [slots, setSlots] = useState<DeliverySlot[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddAreaModal, setShowAddAreaModal] = useState(false)
  const [newArea, setNewArea] = useState({
    name: '',
    pincode: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    deliveryCharge: '49',
    freeDeliveryMin: '499',
  })
  const [saving, setSaving] = useState(false)

  const fetchDeliveryData = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/delivery/areas')
      const data = await res.json()
      if (res.ok && data.data) {
        setAreas(data.data.areas || [])
        setSlots(data.data.slots || [])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDeliveryData()
  }, [])

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/delivery/areas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newArea),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Pincode service area added!')
        setShowAddAreaModal(false)
        setNewArea({
          name: '',
          pincode: '',
          city: 'Mumbai',
          state: 'Maharashtra',
          deliveryCharge: '49',
          freeDeliveryMin: '499',
        })
        fetchDeliveryData()
      } else {
        toast.error(data.error || 'Failed to add area')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteArea = async (id: string, name: string) => {
    if (!confirm(`Delete delivery area "${name}"?`)) return
    try {
      const res = await fetch(`/api/delivery/areas?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Area deleted')
        fetchDeliveryData()
      }
    } catch {
      toast.error('Could not delete')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Truck size={22} color="var(--primary)" /> Delivery Logistics & Service Zones
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Configure serviceable pincodes, shipping fees, free delivery rules, and dispatch slots
          </p>
        </div>
        <button
          onClick={() => setShowAddAreaModal(true)}
          className="btn btn-primary btn-sm"
          style={{ display: 'inline-flex', gap: '0.375rem', alignItems: 'center' }}
        >
          <Plus size={16} /> Add Service Pincode
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Serviceable Pincodes Table */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
            Serviceable Delivery Zones ({areas.length})
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                  {['Pincode', 'Zone Name', 'City / State', 'Delivery Fee', 'Free Above', 'Action'].map((h) => (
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
                      {Array.from({ length: 6 }, (_, j) => (
                        <td key={j} style={{ padding: '1rem' }}>
                          <div className="skeleton" style={{ height: 16, width: 80 }} />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : areas.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No delivery zones added yet
                    </td>
                  </tr>
                ) : (
                  areas.map((a, i) => (
                    <tr key={a.id} style={{ borderBottom: i < areas.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'monospace' }}>
                        {a.pincode}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 700, fontSize: '0.875rem' }}>
                        {a.name}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {a.city}, {a.state}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem' }}>
                        {a.deliveryCharge === 0 ? 'FREE' : `₹${a.deliveryCharge}`}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600 }}>
                        {a.freeDeliveryMin ? `≥ ₹${a.freeDeliveryMin}` : '–'}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <button
                          onClick={() => handleDeleteArea(a.id, a.name)}
                          className="btn btn-ghost btn-icon btn-sm"
                          style={{ color: 'var(--danger)' }}
                          title="Delete"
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

        {/* Dispatch Slots List */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Clock size={16} color="var(--primary)" /> Delivery Time Slots
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {slots.map((s) => (
              <div
                key={s.id}
                style={{
                  padding: '0.875rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  background: 'var(--gray-50)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Hours: {s.startTime} – {s.endTime}
                  {s.isSameDay && <span style={{ color: 'var(--success)', fontWeight: 600, marginLeft: '0.5rem' }}>⚡ Same-day</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Pincode Modal */}
      {showAddAreaModal && (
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
              maxWidth: 440,
              width: '100%',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-xl)',
            }}
          >
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Add Service Zone Pincode</h3>
            <form onSubmit={handleAddArea} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Zone / Neighborhood Name *</label>
                <input
                  required
                  className="form-input"
                  value={newArea.name}
                  onChange={(e) => setNewArea((a) => ({ ...a, name: e.target.value }))}
                  placeholder="e.g. Juhu & Vile Parle"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Pincode *</label>
                  <input
                    required
                    className="form-input"
                    value={newArea.pincode}
                    onChange={(e) => setNewArea((a) => ({ ...a, pincode: e.target.value }))}
                    placeholder="400049"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    required
                    className="form-input"
                    value={newArea.city}
                    onChange={(e) => setNewArea((a) => ({ ...a, city: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Delivery Fee (₹)</label>
                  <input
                    required
                    type="number"
                    className="form-input"
                    value={newArea.deliveryCharge}
                    onChange={(e) => setNewArea((a) => ({ ...a, deliveryCharge: e.target.value }))}
                    placeholder="49"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Free Delivery Min (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newArea.freeDeliveryMin}
                    onChange={(e) => setNewArea((a) => ({ ...a, freeDeliveryMin: e.target.value }))}
                    placeholder="499"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 1 }}>
                  {saving ? 'Saving...' : 'Add Service Zone'}
                </button>
                <button type="button" onClick={() => setShowAddAreaModal(false)} className="btn btn-ghost">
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
