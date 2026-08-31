'use client'

import { useEffect, useState } from 'react'
import { Star, Check, X, Trash2, MessageSquare, CheckCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

interface ReviewItem {
  id: string
  rating: number
  title?: string
  body?: string
  status: string
  createdAt: string
  product: {
    name: string
    slug: string
  }
  customer: {
    firstName: string
    lastName: string
  }
  user: {
    email: string
  }
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const url = statusFilter ? `/api/reviews?status=${statusFilter}` : '/api/reviews'
      const res = await fetch(url)
      const data = await res.json()
      if (res.ok && data.data) {
        setReviews(data.data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [statusFilter])

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      })
      if (res.ok) {
        toast.success(`Review ${newStatus.toLowerCase()}`)
        fetchReviews()
      } else {
        toast.error('Failed to update status')
      }
    } catch {
      toast.error('Network error')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review permanently?')) return
    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Review deleted')
        fetchReviews()
      }
    } catch {
      toast.error('Could not delete review')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Star size={22} color="var(--primary)" /> Customer Reviews Moderation
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Moderate ratings, testimonials, and verified customer feedback
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['', 'PENDING', 'APPROVED', 'HIDDEN'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className="btn btn-sm"
              style={{
                background: statusFilter === st ? 'var(--primary)' : 'white',
                color: statusFilter === st ? 'white' : 'var(--text-secondary)',
                border: '1px solid var(--border)',
              }}
            >
              {st || 'All Reviews'}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                {['Product', 'Customer', 'Rating', 'Review Content', 'Status', 'Date', 'Actions'].map((h) => (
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
                        <div className="skeleton" style={{ height: 16, width: j === 0 ? 120 : 70 }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No reviews in this status
                  </td>
                </tr>
              ) : (
                reviews.map((r, i) => (
                  <tr key={r.id} style={{ borderBottom: i < reviews.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 700, fontSize: '0.875rem' }}>
                      {r.product.name}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem' }}>
                      <div>{r.customer.firstName} {r.customer.lastName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.user.email}</div>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '2px' }}>
                        {Array.from({ length: 5 }, (_, starIdx) => (
                          <Star
                            key={starIdx}
                            size={14}
                            fill={starIdx < r.rating ? '#f59e0b' : 'none'}
                            stroke={starIdx < r.rating ? '#f59e0b' : '#d1d5db'}
                          />
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', maxWidth: 300 }}>
                      {r.title && <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{r.title}</div>}
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.body || '–'}
                      </div>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span
                        className={
                          r.status === 'APPROVED'
                            ? 'badge badge-success'
                            : r.status === 'PENDING'
                            ? 'badge badge-warning'
                            : 'badge badge-danger'
                        }
                      >
                        {r.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        {r.status !== 'APPROVED' && (
                          <button
                            onClick={() => handleUpdateStatus(r.id, 'APPROVED')}
                            className="btn btn-sm btn-ghost btn-icon"
                            style={{ color: 'var(--success)' }}
                            title="Approve"
                          >
                            <Check size={16} />
                          </button>
                        )}
                        {r.status !== 'HIDDEN' && (
                          <button
                            onClick={() => handleUpdateStatus(r.id, 'HIDDEN')}
                            className="btn btn-sm btn-ghost btn-icon"
                            style={{ color: 'var(--warning)' }}
                            title="Hide"
                          >
                            <X size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="btn btn-sm btn-ghost btn-icon"
                          style={{ color: 'var(--danger)' }}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
