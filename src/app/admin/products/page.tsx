'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

interface Product {
  id: string; name: string; sku: string; category: { name: string }
  basePrice: number; mrp: number; discount: number
  isActive: boolean; isFeatured: boolean; isBestSeller: boolean
  inventory?: { currentStock: number; isOutOfStock: boolean }
  createdAt: string
}

function formatPrice(n: number) { return '₹' + n.toLocaleString('en-IN') }

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(true)
  const PAGE_SIZE = 15

  const fetchProducts = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE), ...(search ? { q: search } : {}) })
    const res = await fetch(`/api/products?${params}`)
    const data = await res.json()
    setProducts(data.products ?? [])
    setTotal(data.total ?? 0)
    setLoading(false)
  }

  useEffect(() => { fetchProducts() }, [page, search])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput)
  }

  const toggleActive = async (id: string, current: boolean) => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    if (res.ok) { toast.success('Updated!'); fetchProducts() }
    else toast.error('Failed to update')
  }

  const deleteProduct = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This action cannot be undone.`)) return
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Product deleted'); fetchProducts() }
    else toast.error('Failed to delete')
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Package size={22} color="var(--primary)" /> Products
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>{total} total products</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 380 }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="form-input"
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>
        <button type="submit" className="btn btn-outline btn-sm">Search</button>
        {search && <button type="button" onClick={() => { setSearch(''); setSearchInput(''); setPage(1) }} className="btn btn-ghost btn-sm">Clear</button>}
      </form>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem', textAlign: 'left',
                    fontWeight: 700, fontSize: '0.75rem', color: 'var(--text-muted)',
                    textTransform: 'uppercase', letterSpacing: '0.04em',
                  }}>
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
                      <td key={j} style={{ padding: '0.875rem 1rem' }}>
                        <div className="skeleton" style={{ height: 16, width: j === 0 ? 160 : 80 }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((p, i) => (
                  <tr key={p.id} style={{ borderBottom: i < products.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{p.name}</div>
                      <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                        {p.isFeatured && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>Featured</span>}
                        {p.isBestSeller && <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Bestseller</span>}
                      </div>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{p.sku}</td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem' }}>{p.category.name}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{formatPrice(p.basePrice)}</div>
                      {p.mrp > p.basePrice && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatPrice(p.mrp)}</div>}
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      {p.inventory ? (
                        <span style={{
                          fontSize: '0.8rem', fontWeight: 700,
                          color: p.inventory.isOutOfStock ? 'var(--danger)' : 'var(--success)',
                        }}>
                          {p.inventory.isOutOfStock ? 'Out of Stock' : `${p.inventory.currentStock} kg`}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>–</span>
                      )}
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <button
                        onClick={() => toggleActive(p.id, p.isActive)}
                        style={{
                          padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)',
                          fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                          border: 'none',
                          background: p.isActive ? 'var(--success-light)' : 'var(--danger-light)',
                          color: p.isActive ? '#065f46' : '#991b1b',
                        }}
                      >
                        {p.isActive ? '● Active' : '○ Inactive'}
                      </button>
                    </td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <Link href={`/admin/products/${p.id}/edit`} className="btn btn-sm btn-ghost btn-icon" title="Edit">
                          <Edit2 size={15} />
                        </Link>
                        <button
                          onClick={() => deleteProduct(p.id, p.name)}
                          className="btn btn-sm btn-ghost btn-icon"
                          title="Delete"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
            </span>
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="btn btn-ghost btn-sm btn-icon">
                <ChevronLeft size={16} />
              </button>
              <span style={{ padding: '0.375rem 0.75rem', fontSize: '0.875rem', fontWeight: 600 }}>
                {page} / {totalPages}
              </span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="btn btn-ghost btn-sm btn-icon">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
