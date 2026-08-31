'use client'

import { useWishlist } from '@/context/WishlistContext'
import { useCart } from '@/context/CartContext'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Heart, Trash2, ShoppingCart, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

export default function WishlistPage() {
  const { data: session } = useSession()
  const { items, removeItem, loading } = useWishlist()
  const { addItem } = useCart()
  const [addingId, setAddingId] = useState<string | null>(null)

  const handleAddToCart = async (productId: string) => {
    setAddingId(productId)
    try {
      await addItem(productId, 1)
      toast.success('Added to cart!')
    } finally {
      setAddingId(null)
    }
  }

  if (!session) {
    return (
      <div style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 450 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🤍</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>Your Wishlist is Waiting</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Please sign in to view and manage items saved to your wishlist.
          </p>
          <Link href="/login?callbackUrl=/wishlist" className="btn btn-primary">
            Sign In to Account
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <Heart size={24} color="var(--primary)" fill="var(--primary)" />
              My Wishlist
              <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                ({items.length} item{items.length !== 1 ? 's' : ''})
              </span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Items saved for future purchases
            </p>
          </div>
          <Link href="/shop" className="btn btn-outline btn-sm">
            Continue Shopping
          </Link>
        </div>

        {loading ? (
          <div className="grid-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="skeleton" style={{ height: 320, borderRadius: 'var(--radius-xl)' }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div style={{
            background: 'white',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            padding: '4rem 2rem',
            textAlign: 'center',
            maxWidth: 480,
            margin: '0 auto',
          }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🐟</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Your wishlist is empty</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              Explore our wide range of fresh catches and save your favorites here.
            </p>
            <Link href="/shop" className="btn btn-primary" style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
              Browse Fresh Seafood <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid-4">
            {items.map((item) => {
              const product = item.product
              const primaryImg = product.images?.find((i: any) => i.isPrimary) || product.images?.[0]
              return (
                <div
                  key={item.id}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <Link href={`/product/${product.slug}`} style={{ position: 'relative', aspectRatio: '1.1', overflow: 'hidden', background: 'var(--gray-50)', display: 'block' }}>
                    {primaryImg ? (
                      <img
                        src={primaryImg.url}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                        🐟
                      </div>
                    )}
                  </Link>

                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                      {product.category?.name}
                    </div>
                    <Link href={`/product/${product.slug}`}>
                      <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                        {product.name}
                      </h3>
                    </Link>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1rem', marginTop: 'auto' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
                        {formatPrice(product.basePrice)}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        /{product.unit}
                      </span>
                      {product.mrp > product.basePrice && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                          {formatPrice(product.mrp)}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        disabled={addingId === product.id}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1, justifyContent: 'center', gap: '0.375rem' }}
                      >
                        {addingId === product.id ? <span className="spinner spinner-white" style={{ width: 14, height: 14 }} /> : <><ShoppingCart size={14} /> Add to Cart</>}
                      </button>
                      <button
                        onClick={() => removeItem(product.id)}
                        className="btn btn-ghost btn-sm btn-icon"
                        title="Remove from wishlist"
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
