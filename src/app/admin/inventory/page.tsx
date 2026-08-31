'use client'

import { useEffect, useState } from 'react'
import { Fish, AlertTriangle, Plus, Minus, RefreshCw, CheckCircle2, ArrowUpDown } from 'lucide-react'
import toast from 'react-hot-toast'

interface InventoryItem {
  id: string
  productId: string
  currentStock: number
  lowStockAlert: number
  isOutOfStock: boolean
  lastRestocked?: string
  product: {
    id: string
    name: string
    sku: string
    unit: string
    basePrice: number
    category: { name: string }
  }
}

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [adjustModal, setAdjustModal] = useState<InventoryItem | null>(null)
  const [adjustType, setAdjustType] = useState('STOCK_IN')
  const [adjustQty, setAdjustQty] = useState('')
  const [adjustReason, setAdjustReason] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchInventory = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/inventory')
      const data = await res.json()
      if (res.ok && data.data) {
        setItems(data.data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInventory()
  }, [])

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adjustModal) return
    setSaving(true)

    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: adjustModal.productId,
          type: adjustType,
          quantity: parseFloat(adjustQty) || 0,
          reason: adjustReason || undefined,
        }),
      })

      if (res.ok) {
        toast.success('Stock adjusted successfully!')
        setAdjustModal(null)
        setAdjustQty('')
        setAdjustReason('')
        fetchInventory()
      } else {
        const d = await res.json()
        toast.error(d.error || 'Failed to adjust stock')
      }
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  const outOfStockCount = items.filter((i) => i.isOutOfStock || i.currentStock <= 0).length
  const lowStockCount = items.filter((i) => !i.isOutOfStock && i.currentStock <= i.lowStockAlert).length

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Fish size={22} color="var(--primary)" /> Inventory & Catch Stock
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Track real-time stock levels, record daily catches & wastage
          </p>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Total SKUs</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem' }}>{items.length}</div>
        </div>

        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--warning)', fontWeight: 700, textTransform: 'uppercase' }}>Low Stock Warning</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--warning)', marginTop: '0.25rem' }}>{lowStockCount}</div>
        </div>

        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--danger)', fontWeight: 700, textTransform: 'uppercase' }}>Out of Stock</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--danger)', marginTop: '0.25rem' }}>{outOfStockCount}</div>
        </div>
      </div>

      {/* Inventory Table */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                {['Product', 'Category', 'Current Stock', 'Alert Threshold', 'Status', 'Last Restocked', 'Actions'].map((h) => (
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
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }, (_, j) => (
                      <td key={j} style={{ padding: '1rem' }}>
                        <div className="skeleton" style={{ height: 16, width: j === 0 ? 140 : 80 }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No inventory records found
                  </td>
                </tr>
              ) : (
                items.map((item, i) => {
                  const isOut = item.isOutOfStock || item.currentStock <= 0
                  const isLow = !isOut && item.currentStock <= item.lowStockAlert
                  return (
                    <tr key={item.id} style={{ borderBottom: i < items.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.product.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: {item.product.sku}</div>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem' }}>{item.product.category.name}</td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '1rem', color: isOut ? 'var(--danger)' : isLow ? 'var(--warning)' : 'var(--text-primary)' }}>
                          {item.currentStock} {item.product.unit}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        ≤ {item.lowStockAlert} {item.product.unit}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        {isOut ? (
                          <span className="badge badge-danger">Out of Stock</span>
                        ) : isLow ? (
                          <span className="badge badge-warning">Low Stock</span>
                        ) : (
                          <span className="badge badge-success">In Stock</span>
                        )}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.lastRestocked ? new Date(item.lastRestocked).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '–'}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <button
                          onClick={() => {
                            setAdjustModal(item)
                            setAdjustType('STOCK_IN')
                            setAdjustQty('')
                          }}
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.75rem', padding: '0.25rem 0.625rem' }}
                        >
                          Adjust Stock
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {adjustModal && (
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
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              Adjust Stock: {adjustModal.product.name}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Current stock: <strong>{adjustModal.currentStock} {adjustModal.product.unit}</strong>
            </p>

            <form onSubmit={handleAdjustSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Movement Type</label>
                <select
                  className="form-input form-select"
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value)}
                >
                  <option value="STOCK_IN">➕ Fresh Catch Arrival (Stock In)</option>
                  <option value="WASTAGE">🗑️ Spoilage / Wastage Deduction</option>
                  <option value="ADJUSTMENT_ADD">➕ Audit Adjustment (Add)</option>
                  <option value="ADJUSTMENT_SUB">➖ Audit Adjustment (Deduct)</option>
                  <option value="SET_STOCK">🔄 Direct Reset Stock Count</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Quantity ({adjustModal.product.unit})</label>
                <input
                  required
                  type="number"
                  step="any"
                  className="form-input"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="e.g. 10"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reason / Notes</label>
                <input
                  className="form-input"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Morning Mumbai dock delivery batch #4"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 1 }}>
                  {saving ? 'Updating...' : 'Confirm Update'}
                </button>
                <button type="button" onClick={() => setAdjustModal(null)} className="btn btn-ghost">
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
