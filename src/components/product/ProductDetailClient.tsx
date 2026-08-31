'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingCart, Heart, Star, ChevronRight, Package, Shield, Truck, Check, Minus, Plus } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { ProductCard } from '@/components/ProductCard'

interface Product {
  id: string; name: string; slug: string; description?: string; shortDesc?: string
  basePrice: number; mrp: number; discount: number; unit: string; origin?: string
  isFresh: boolean; isFrozen: boolean; isBestSeller: boolean; isFreshToday: boolean
  storageInst?: string; cookingSugg?: string; packagingDetail?: string
  category: { id: string; name: string; slug: string }
  images: { id: string; url: string; altText?: string; isPrimary: boolean }[]
  variants: { id: string; name: string; price: number; mrp: number }[]
  cleaningOpts: { id: string; name: string; additionalCost: number; description?: string }[]
  inventory?: { currentStock: number; isOutOfStock: boolean }
  reviews: { id: string; rating: number; title?: string; body?: string; createdAt: Date; user: { name?: string } }[]
}

interface Props {
  product: Product
  related: any[]
  avgRating: number | null
}

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

export function ProductDetailClient({ product, related, avgRating }: Props) {
  const { addItem } = useCart()
  const { toggle, isWishlisted } = useWishlist()

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(product.variants[0]?.id)
  const [selectedCleaning, setSelectedCleaning] = useState<string | undefined>()
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'reviews'>('description')

  const variant = product.variants.find(v => v.id === selectedVariant)
  const cleaningOpt = product.cleaningOpts.find(c => c.id === selectedCleaning)
  const price = variant ? variant.price : product.basePrice
  const mrp = variant ? variant.mrp : product.mrp
  const cleaningCost = cleaningOpt?.additionalCost ?? 0
  const total = (price + cleaningCost) * qty
  const discountPct = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : product.discount
  const isOutOfStock = product.inventory?.isOutOfStock ?? false

  const handleAddToCart = async () => {
    setAdding(true)
    await addItem(product.id, qty, selectedVariant, selectedCleaning)
    setAdding(false)
  }

  return (
    <div style={{ padding: '2rem 0 4rem' }}>
      <div className="container">
        {/* Breadcrumb */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          <Link href="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
          <ChevronRight size={14} />
          <Link href="/shop" style={{ color: 'var(--text-muted)' }}>Shop</Link>
          <ChevronRight size={14} />
          <Link href={`/shop?category=${product.category.slug}`} style={{ color: 'var(--text-muted)' }}>{product.category.name}</Link>
          <ChevronRight size={14} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{product.name}</span>
        </nav>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>
          {/* Images */}
          <div>
            <div style={{
              borderRadius: 'var(--radius-xl)', overflow: 'hidden',
              background: 'var(--gray-50)', aspectRatio: '1',
              position: 'relative', border: '1px solid var(--border)',
            }}>
              {product.images[selectedImage] ? (
                <img
                  src={product.images[selectedImage].url}
                  alt={product.images[selectedImage].altText ?? product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '6rem' }}>
                  🐟
                </div>
              )}
              {product.isFresh && !product.isFrozen && (
                <span className="tag-fresh" style={{ top: '1rem', left: '1rem', fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}>
                  🌿 Fresh Today
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div style={{ display: 'flex', gap: '0.625rem', marginTop: '0.875rem', overflowX: 'auto' }}>
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(i)}
                    style={{
                      width: 72, height: 72, borderRadius: 'var(--radius-md)',
                      overflow: 'hidden', flexShrink: 0, padding: 0, cursor: 'pointer',
                      border: i === selectedImage ? '2.5px solid var(--primary)' : '2px solid var(--border)',
                      opacity: i === selectedImage ? 1 : 0.7,
                      transition: 'var(--transition)',
                    }}
                  >
                    <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{product.category.name}</span>
              {product.isFresh && <span className="badge badge-success">🌿 Fresh</span>}
              {product.isFrozen && <span className="badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>❄️ Frozen</span>}
              {product.isBestSeller && <span className="badge badge-warning">⭐ Bestseller</span>}
              {isOutOfStock && <span className="badge badge-danger">Out of Stock</span>}
            </div>

            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.625rem' }}>{product.name}</h1>

            {/* Rating */}
            {avgRating !== null && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <div className="stars" style={{ fontSize: '1rem' }}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={16} fill={i < Math.round(avgRating) ? '#f59e0b' : 'none'} stroke={i < Math.round(avgRating) ? '#f59e0b' : '#d1d5db'} />
                  ))}
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{avgRating.toFixed(1)}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>({product.reviews.length} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-dark)' }}>{formatPrice(price)}</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>per {product.unit}</span>
              </div>
              {mrp > price && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginTop: '0.25rem' }}>
                  <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.9375rem' }}>MRP {formatPrice(mrp)}</span>
                  {discountPct > 0 && <span className="badge badge-success">{discountPct}% OFF</span>}
                </div>
              )}
              {cleaningCost > 0 && (
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  + {formatPrice(cleaningCost)} cleaning charge
                </div>
              )}
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>
                  Size / Weight
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {product.variants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      style={{
                        padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)',
                        border: `2px solid ${selectedVariant === v.id ? 'var(--primary)' : 'var(--border)'}`,
                        background: selectedVariant === v.id ? 'var(--primary-50)' : 'white',
                        color: selectedVariant === v.id ? 'var(--primary-dark)' : 'var(--text-secondary)',
                        fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
                        transition: 'var(--transition)',
                      }}
                    >
                      {v.name} — {formatPrice(v.price)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Cleaning Options */}
            {product.cleaningOpts.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>
                  Cleaning Preference
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => setSelectedCleaning(undefined)}
                    style={{
                      padding: '0.4rem 0.875rem', borderRadius: 'var(--radius-md)',
                      border: `2px solid ${!selectedCleaning ? 'var(--primary)' : 'var(--border)'}`,
                      background: !selectedCleaning ? 'var(--primary-50)' : 'white',
                      color: !selectedCleaning ? 'var(--primary-dark)' : 'var(--text-secondary)',
                      fontWeight: 500, fontSize: '0.8125rem', cursor: 'pointer',
                    }}
                  >
                    None (Whole)
                  </button>
                  {product.cleaningOpts.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedCleaning(opt.id)}
                      style={{
                        padding: '0.4rem 0.875rem', borderRadius: 'var(--radius-md)',
                        border: `2px solid ${selectedCleaning === opt.id ? 'var(--primary)' : 'var(--border)'}`,
                        background: selectedCleaning === opt.id ? 'var(--primary-50)' : 'white',
                        color: selectedCleaning === opt.id ? 'var(--primary-dark)' : 'var(--text-secondary)',
                        fontWeight: 500, fontSize: '0.8125rem', cursor: 'pointer',
                      }}
                    >
                      {opt.name}
                      {opt.additionalCost > 0 && ` (+${formatPrice(opt.additionalCost)})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + CTA */}
            <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0',
                border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden',
              }}>
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={{ padding: '0.625rem 0.875rem', background: 'var(--gray-50)', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '1rem' }}
                  disabled={qty <= 1}
                >
                  <Minus size={14} />
                </button>
                <span style={{ padding: '0.625rem 1rem', fontWeight: 700, fontSize: '1rem', minWidth: 40, textAlign: 'center' }}>
                  {qty}
                </span>
                <button
                  onClick={() => setQty(q => q + 1)}
                  style={{ padding: '0.625rem 0.875rem', background: 'var(--gray-50)', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '1rem' }}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || adding}
                className="btn btn-primary btn-lg"
                style={{ flex: 1, minWidth: 160, position: 'relative' }}
              >
                {adding ? (
                  <span className="spinner" style={{ width: 18, height: 18 }} />
                ) : (
                  <>
                    <ShoppingCart size={18} />
                    {isOutOfStock ? 'Out of Stock' : `Add to Cart • ${formatPrice(total)}`}
                  </>
                )}
              </button>

              <button
                onClick={() => toggle(product.id)}
                className="btn btn-icon"
                style={{
                  border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)',
                  color: isWishlisted(product.id) ? 'var(--danger)' : 'var(--text-muted)',
                  padding: '0.75rem',
                }}
              >
                <Heart size={20} fill={isWishlisted(product.id) ? 'var(--danger)' : 'none'} />
              </button>
            </div>

            {/* Trust badges */}
            <div style={{
              display: 'flex', gap: '1.25rem',
              padding: '1rem', background: 'var(--gray-50)',
              borderRadius: 'var(--radius-lg)', flexWrap: 'wrap',
            }}>
              {[
                { icon: Truck, text: 'Free delivery above ₹499' },
                { icon: Shield, text: 'Quality guaranteed' },
                { icon: Package, text: 'Hygienically packed' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  <Icon size={14} color="var(--primary)" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            {product.origin && (
              <p style={{ marginTop: '0.875rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                🗺️ Origin: <strong style={{ color: 'var(--text-secondary)' }}>{product.origin}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ marginTop: '3rem' }}>
          <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', gap: '0', marginBottom: '1.5rem' }}>
            {[
              { key: 'description', label: 'Description' },
              { key: 'details', label: 'Product Details' },
              { key: 'reviews', label: `Reviews (${product.reviews.length})` },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                style={{
                  padding: '0.75rem 1.5rem',
                  fontWeight: 600, fontSize: '0.9375rem',
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-muted)',
                  borderBottom: `2.5px solid ${activeTab === tab.key ? 'var(--primary)' : 'transparent'}`,
                  marginBottom: -2,
                  transition: 'var(--transition)',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div style={{ maxWidth: 720 }}>
              {product.description ? (
                <p style={{ lineHeight: 1.8, color: 'var(--text-secondary)' }}>{product.description}</p>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>No description available.</p>
              )}
              {product.cookingSugg && (
                <div style={{ marginTop: '1.25rem', padding: '1rem 1.25rem', background: 'var(--primary-50)', borderRadius: 'var(--radius-lg)', borderLeft: '3px solid var(--primary)' }}>
                  <strong style={{ color: 'var(--primary-dark)', fontSize: '0.875rem' }}>💡 Cooking Suggestion</strong>
                  <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{product.cookingSugg}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'details' && (
            <div style={{ maxWidth: 600 }}>
              {[
                { label: 'Unit', value: product.unit },
                { label: 'Origin', value: product.origin },
                { label: 'Storage', value: product.storageInst },
                { label: 'Packaging', value: product.packagingDetail },
                { label: 'Type', value: product.isFresh ? 'Fresh' : product.isFrozen ? 'Frozen' : '-' },
              ].filter(r => r.value).map(({ label, value }) => (
                <div key={label} style={{
                  display: 'flex', padding: '0.75rem 0',
                  borderBottom: '1px solid var(--border)',
                }}>
                  <span style={{ width: 150, flexShrink: 0, fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{label}</span>
                  <span style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>{value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ maxWidth: 720 }}>
              {product.reviews.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⭐</div>
                  <p>No reviews yet. Be the first to review!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {product.reviews.map(r => (
                    <div key={r.id} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', color: 'var(--primary-dark)' }}>
                            {(r.user.name ?? 'U')[0].toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.user.name ?? 'Customer'}</span>
                        </div>
                        <div className="stars">
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star key={i} size={13} fill={i < r.rating ? '#f59e0b' : 'none'} stroke={i < r.rating ? '#f59e0b' : '#d1d5db'} />
                          ))}
                        </div>
                      </div>
                      {r.title && <h4 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{r.title}</h4>}
                      {r.body && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.body}</p>}
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <div className="section-header">
              <div>
                <h2 className="section-title" style={{ fontSize: '1.5rem' }}>You May Also Like</h2>
              </div>
              <Link href={`/shop?category=${product.category.slug}`} className="btn btn-outline btn-sm">See All →</Link>
            </div>
            <div className="grid-4">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
