import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { ProductCard } from '@/components/ProductCard'

async function getFeaturedProducts() {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true, deletedAt: null },
    orderBy: [{ isBestSeller: 'desc' }, { sortOrder: 'asc' }],
    take: 8,
    include: {
      category: { select: { name: true } },
      images: { select: { url: true, isPrimary: true }, orderBy: { sortOrder: 'asc' } },
      reviews: { select: { rating: true }, where: { status: 'APPROVED' } },
    },
  })
  return products.map(p => ({
    ...p,
    avgRating: p.reviews.length > 0
      ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
      : undefined,
    reviewCount: p.reviews.length,
  }))
}

export async function FeaturedProducts() {
  const products = await getFeaturedProducts()

  if (products.length === 0) {
    return (
      <section style={{ padding: '4rem 0' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Premium catches, hand-picked daily</p>
            </div>
            <Link href="/shop" className="btn btn-outline btn-sm">View All →</Link>
          </div>
          <div style={{
            background: 'white', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)', padding: '3rem',
            textAlign: 'center', color: 'var(--text-muted)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🐟</div>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Fresh products coming soon!
            </p>
            <p style={{ marginTop: '0.5rem' }}>
              Run the seed script to add products:{' '}
              <code style={{ background: 'var(--gray-100)', padding: '0.2rem 0.4rem', borderRadius: 4 }}>
                npx prisma db seed
              </code>
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section style={{ padding: '4rem 0' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Featured Products</h2>
            <p className="section-subtitle">Premium catches, hand-picked daily</p>
          </div>
          <Link href="/shop" className="btn btn-outline btn-sm">View All →</Link>
        </div>

        <div className="grid-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product as any} />
          ))}
        </div>
      </div>
    </section>
  )
}
