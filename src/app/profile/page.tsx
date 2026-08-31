'use client'

import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { User, MapPin, Package, Heart, LogOut, Plus, Trash2, CheckCircle, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

interface Address {
  id: string
  label: string
  firstName: string
  lastName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  isDefault: boolean
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loadingAddresses, setLoadingAddresses] = useState(true)
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    firstName: '',
    lastName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  })
  const [savingAddress, setSavingAddress] = useState(false)

  const fetchAddresses = async () => {
    try {
      const res = await fetch('/api/addresses')
      const data = await res.json()
      if (res.ok) setAddresses(data.addresses || [])
    } finally {
      setLoadingAddresses(false)
    }
  }

  useEffect(() => {
    if (session) fetchAddresses()
  }, [session])

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingAddress(true)
    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAddress),
      })
      if (res.ok) {
        toast.success('Address added!')
        setShowAddressModal(false)
        setNewAddress({
          label: 'Home',
          firstName: '',
          lastName: '',
          phone: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          pincode: '',
          isDefault: false,
        })
        fetchAddresses()
      } else {
        const d = await res.json()
        toast.error(d.error || 'Failed to save address')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSavingAddress(false)
    }
  }

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Delete this address?')) return
    try {
      const res = await fetch(`/api/addresses?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Address deleted')
        fetchAddresses()
      }
    } catch {
      toast.error('Could not delete address')
    }
  }

  if (!session) {
    return (
      <div style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 450 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>👤</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>Sign in to View Profile</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Manage your personal information, saved addresses and order history.
          </p>
          <Link href="/login?callbackUrl=/profile" className="btn btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  const user = session.user as any
  const role = user?.role || 'CUSTOMER'

  return (
    <div style={{ padding: '2.5rem 0 5rem', background: 'var(--bg-base)', minHeight: '85vh' }}>
      <div className="container" style={{ maxWidth: 860 }}>
        {/* Profile Card Header */}
        <div
          style={{
            background: 'white',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            padding: '2rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '1.75rem',
                fontWeight: 800,
              }}
            >
              {(user.name || user.email || 'U')[0].toUpperCase()}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{user.name || 'Valued Customer'}</h1>
                {['ADMIN', 'MANAGER', 'STAFF'].includes(role) && (
                  <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Shield size={12} /> {role}
                  </span>
                )}
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                {user.email}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {['ADMIN', 'MANAGER', 'STAFF'].includes(role) && (
              <Link href="/admin" className="btn btn-primary btn-sm">
                Go to Admin Dashboard
              </Link>
            )}
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="btn btn-outline btn-sm"
              style={{ borderColor: 'var(--danger)', color: 'var(--danger)', display: 'inline-flex', gap: '0.375rem', alignItems: 'center' }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>

        {/* Quick Nav Links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          <Link
            href="/orders"
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Package size={20} color="var(--primary)" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>My Orders</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Track, cancel & review</div>
            </div>
          </Link>

          <Link
            href="/wishlist"
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={20} color="var(--primary)" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Wishlist</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Saved seafood items</div>
            </div>
          </Link>

          <Link
            href="/cart"
            style={{
              background: 'white',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={20} color="var(--primary)" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>My Cart</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ready for checkout</div>
            </div>
          </Link>
        </div>

        {/* Addresses Section */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Saved Delivery Addresses</h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Manage locations for your seafood deliveries</p>
            </div>
            <button
              onClick={() => setShowAddressModal(true)}
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', gap: '0.375rem', alignItems: 'center' }}
            >
              <Plus size={16} /> Add Address
            </button>
          </div>

          {loadingAddresses ? (
            <div className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-lg)' }} />
          ) : addresses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', background: 'var(--gray-50)', borderRadius: 'var(--radius-lg)' }}>
              <MapPin size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No addresses saved yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.25rem',
                    position: 'relative',
                    background: addr.isDefault ? 'var(--primary-50)' : 'white',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{addr.label}</span>
                      {addr.isDefault && <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Default</span>}
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="btn btn-ghost btn-icon btn-sm"
                      style={{ color: 'var(--danger)' }}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                    {addr.firstName} {addr.lastName} • {addr.phone}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}<br />
                    {addr.city}, {addr.state} – {addr.pincode}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal for Add Address */}
        {showAddressModal && (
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
                maxWidth: 500,
                width: '100%',
                padding: '2rem',
                boxShadow: 'var(--shadow-xl)',
              }}
            >
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem' }}>Add New Address</h3>
              <form onSubmit={handleSaveAddress} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.firstName}
                      onChange={(e) => setNewAddress((a) => ({ ...a, firstName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.lastName}
                      onChange={(e) => setNewAddress((a) => ({ ...a, lastName: e.target.value }))}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Label (Home/Work)</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.label}
                      onChange={(e) => setNewAddress((a) => ({ ...a, label: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Address Line 1</label>
                  <input
                    required
                    className="form-input"
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress((a) => ({ ...a, addressLine1: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Address Line 2 (Optional)</label>
                  <input
                    className="form-input"
                    value={newAddress.addressLine2}
                    onChange={(e) => setNewAddress((a) => ({ ...a, addressLine2: e.target.value }))}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress((a) => ({ ...a, state: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pincode</label>
                    <input
                      required
                      className="form-input"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress((a) => ({ ...a, pincode: e.target.value }))}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                  <button type="submit" disabled={savingAddress} className="btn btn-primary" style={{ flex: 1 }}>
                    {savingAddress ? 'Saving...' : 'Save Address'}
                  </button>
                  <button type="button" onClick={() => setShowAddressModal(false)} className="btn btn-ghost">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
