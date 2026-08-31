'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Save, Trash2, Plus, Image as ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'

interface Category {
  id: string
  name: string
  slug: string
}

interface ProductFormData {
  id?: string
  sku: string
  name: string
  slug: string
  categoryId: string
  basePrice: number
  mrp: number
  discount: number
  unit: string
  isFresh: boolean
  isFrozen: boolean
  isFeatured: boolean
  isBestSeller: boolean
  isFreshToday: boolean
  isActive: boolean
  description: string
  shortDesc: string
  origin: string
  storageInst: string
  cookingSugg: string
  stock: number
  imageUrl: string
}

interface Props {
  initialData?: any
  isEdit?: boolean
}

export function ProductForm({ initialData, isEdit }: Props) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<ProductFormData>({
    sku: initialData?.sku || '',
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    categoryId: initialData?.categoryId || '',
    basePrice: initialData?.basePrice || 0,
    mrp: initialData?.mrp || 0,
    discount: initialData?.discount || 0,
    unit: initialData?.unit || 'kg',
    isFresh: initialData?.isFresh ?? true,
    isFrozen: initialData?.isFrozen ?? false,
    isFeatured: initialData?.isFeatured ?? false,
    isBestSeller: initialData?.isBestSeller ?? false,
    isFreshToday: initialData?.isFreshToday ?? false,
    isActive: initialData?.isActive ?? true,
    description: initialData?.description || '',
    shortDesc: initialData?.shortDesc || '',
    origin: initialData?.origin || '',
    storageInst: initialData?.storageInst || '',
    cookingSugg: initialData?.cookingSugg || '',
    stock: initialData?.inventory?.currentStock ?? 10,
    imageUrl: initialData?.images?.[0]?.url || '',
  })

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.data || d.categories || []))
      .catch(() => {})
  }, [])

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: isEdit ? prev.slug : generateSlug(val),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = isEdit ? `/api/products/${initialData.id}` : '/api/products'
      const method = isEdit ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()
      if (res.ok) {
        toast.success(isEdit ? 'Product updated!' : 'Product created!')
        router.push('/admin/products')
        router.refresh()
      } else {
        toast.error(data.error || 'Operation failed')
      }
    } catch {
      toast.error('Network error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 840 }}>
      <Link
        href="/admin/products"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.375rem',
          color: 'var(--text-muted)',
          fontSize: '0.875rem',
          marginBottom: '1.5rem',
        }}
      >
        <ChevronLeft size={16} /> Back to Products
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
          {isEdit ? `Edit Product: ${formData.name}` : 'Add New Seafood Product'}
        </h1>
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}
        >
          <Save size={16} />
          {loading ? 'Saving...' : 'Save Product'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Core Details */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>General Information</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                required
                className="form-input"
                value={formData.name}
                onChange={handleNameChange}
                placeholder="e.g. Fresh Tiger Prawns"
              />
            </div>

            <div className="form-group">
              <label className="form-label">SKU (Unique Code) *</label>
              <input
                required
                className="form-input"
                value={formData.sku}
                onChange={(e) => setFormData((f) => ({ ...f, sku: e.target.value }))}
                placeholder="e.g. PRW-TIGER-001"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">URL Slug *</label>
              <input
                required
                className="form-input"
                value={formData.slug}
                onChange={(e) => setFormData((f) => ({ ...f, slug: e.target.value }))}
                placeholder="fresh-tiger-prawns"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                required
                className="form-input form-select"
                value={formData.categoryId}
                onChange={(e) => setFormData((f) => ({ ...f, categoryId: e.target.value }))}
              >
                <option value="">Select a Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Short Description</label>
            <input
              className="form-input"
              value={formData.shortDesc}
              onChange={(e) => setFormData((f) => ({ ...f, shortDesc: e.target.value }))}
              placeholder="Crisp one-sentence summary for search and previews"
            />
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Full Description</label>
            <textarea
              className="form-input form-textarea"
              value={formData.description}
              onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
              placeholder="Detailed description of freshness, source, catch method, texture..."
              style={{ minHeight: 100 }}
            />
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Pricing & Stock</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Base Price (₹) *</label>
              <input
                required
                type="number"
                step="any"
                className="form-input"
                value={formData.basePrice}
                onChange={(e) => setFormData((f) => ({ ...f, basePrice: parseFloat(e.target.value) || 0 }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">MRP (₹) *</label>
              <input
                required
                type="number"
                step="any"
                className="form-input"
                value={formData.mrp}
                onChange={(e) => setFormData((f) => ({ ...f, mrp: parseFloat(e.target.value) || 0 }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Unit *</label>
              <select
                className="form-input form-select"
                value={formData.unit}
                onChange={(e) => setFormData((f) => ({ ...f, unit: e.target.value }))}
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="g">g (Gram)</option>
                <option value="piece">piece (Per Item)</option>
                <option value="pack">pack (Pre-packaged)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Current Stock ({formData.unit})</label>
              <input
                type="number"
                step="any"
                className="form-input"
                value={formData.stock}
                onChange={(e) => setFormData((f) => ({ ...f, stock: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
        </div>

        {/* Sourcing & Culinary Details */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Culinary & Storage Advice</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Origin / Sourced From</label>
              <input
                className="form-input"
                value={formData.origin}
                onChange={(e) => setFormData((f) => ({ ...f, origin: e.target.value }))}
                placeholder="e.g. Arabian Sea / West Bengal"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Storage Instructions</label>
              <input
                className="form-input"
                value={formData.storageInst}
                onChange={(e) => setFormData((f) => ({ ...f, storageInst: e.target.value }))}
                placeholder="e.g. Keep chilled at 0-4°C"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Cooking & Recipe Suggestion</label>
            <input
              className="form-input"
              value={formData.cookingSugg}
              onChange={(e) => setFormData((f) => ({ ...f, cookingSugg: e.target.value }))}
              placeholder="e.g. Best prepared as Rawa fry or Malvani curry"
            />
          </div>
        </div>

        {/* Product Badges & Flags */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Attributes & Visibility</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData((f) => ({ ...f, isActive: e.target.checked }))}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Active in Store</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isFresh}
                onChange={(e) => setFormData((f) => ({ ...f, isFresh: e.target.checked }))}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Fresh Catch</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData((f) => ({ ...f, isFeatured: e.target.checked }))}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Featured on Home</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isBestSeller}
                onChange={(e) => setFormData((f) => ({ ...f, isBestSeller: e.target.checked }))}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Bestseller Badge</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.isFreshToday}
                onChange={(e) => setFormData((f) => ({ ...f, isFreshToday: e.target.checked }))}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Fresh Today Badge</span>
            </label>
          </div>
        </div>
      </div>
    </form>
  )
}
