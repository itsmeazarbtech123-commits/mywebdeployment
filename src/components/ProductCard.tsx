'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, Heart, Star } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'

export interface ProductCardProps {
  id: string
  name: string
  slug: string
  basePrice: number
  mrp: number
  discount: number
  unit: string
  isFresh: boolean
  isFrozen: boolean
  isBestSeller: boolean
  category?: { name: string }
  images?: { url: string; isPrimary: boolean }[]
  avgRating?: number
  reviewCount?: number
}

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 0 })
}

export function ProductCard({ product }: { product: ProductCardProps }) {
  const { addItem } = useCart()
  const { toggle, isWishlisted } = useWishlist()

  const primaryImage = product.images?.find(i => i.isPrimary) ?? product.images?.[0]
  const discountPct = product.mrp > 0
    ? Math.round(((product.mrp - product.basePrice) / product.mrp) * 100)
    : product.discount

  return (
    <div className="product-card">
      {/* Image */}
      <div className="product-card-image">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden>
          {primaryImage ? (
            <img src={primaryImage.url} alt={product.name} loading="lazy" />
          ) : (
            <div style={{
              width: '100%', height: '100%', minHeight: 200,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)',
              fontSize: '3.5rem',
            }}>
              🐟
            </div>
          )}
        </Link>

        {/* Tags */}
        {product.isFresh && !product.isFrozen && (
          <span className="tag-fresh">🌿 Fresh</span>
        )}
        {product.isFrozen && (
          <span className="tag-fresh tag-frozen">❄️ Frozen</span>
        )}
        {product.isBestSeller && !product.isFresh && (
          <span className="tag-fresh tag-bestseller">⭐ Bestseller</span>
        )}

        {/* Wishlist btn */}
        <button
          onClick={() => toggle(product.id)}
          aria-label={isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
          style={{
            position: 'absolute', top: '0.625rem', right: '0.625rem',
            width: 32, height: 32, borderRadius: '50%',
            background: 'white', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-md)',
            color: isWishlisted(product.id) ? '#ef4444' : 'var(--gray-400)',
            transition: 'var(--transition)',
            zIndex: 2,
          }}
        >
          <Heart size={16} fill={isWishlisted(product.id) ? '#ef4444' : 'none'} />
        </button>
      </div>

      {/* Body */}
      <div className="product-card-body">
        {product.category && (
          <div className="product-card-meta">{product.category.name} · per {product.unit}</div>
        )}

        <Link href={`/product/${product.slug}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>

        {/* Rating */}
        {product.avgRating !== undefined && product.reviewCount !== undefined && product.reviewCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.5rem' }}>
            <div className="stars">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  size={12}
                  fill={i < Math.round(product.avgRating!) ? '#f59e0b' : 'none'}
                  stroke={i < Math.round(product.avgRating!) ? '#f59e0b' : '#d1d5db'}
                />
              ))}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {product.avgRating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        )}

        {/* Price + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.25rem' }}>
          <div className="product-card-price">
            <span className="price-current">{formatPrice(product.basePrice)}</span>
            {product.mrp > product.basePrice && (
              <span className="price-original">{formatPrice(product.mrp)}</span>
            )}
            {discountPct > 0 && (
              <span className="price-discount">{discountPct}% off</span>
            )}
          </div>

          <button
            onClick={() => addItem(product.id)}
            className="btn btn-primary btn-sm"
            aria-label={`Add ${product.name} to cart`}
            style={{ padding: '0.375rem 0.625rem', borderRadius: 'var(--radius-md)', flexShrink: 0 }}
          >
            <ShoppingCart size={14} />
            <span style={{ fontSize: '0.8rem' }}>Add</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="product-card">
      <div className="skeleton" style={{ aspectRatio: '1', width: '100%' }} />
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div className="skeleton" style={{ height: 14, width: '40%' }} />
        <div className="skeleton" style={{ height: 18, width: '90%' }} />
        <div className="skeleton" style={{ height: 18, width: '70%' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
          <div className="skeleton" style={{ height: 22, width: '40%' }} />
          <div className="skeleton" style={{ height: 32, width: 68, borderRadius: 8 }} />
        </div>
      </div>
    </div>
  )
}
