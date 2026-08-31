import { prisma } from '@/lib/prisma'
import { ProductCard } from '@/components/ProductCard'
import { SortSelect } from '@/components/shop/SortSelect'
import Link from 'next/link'
import { SlidersHorizontal } from 'lucide-react'

interface Props {
  params: {
    q?: string
    category?: string
    filter?: string
    page?: string
    sort?: string
  }
}

const PAGE_SIZE = 12



export async function ShopContent({ params }: Props) {
  const { q, category, filter, sort = 'featured' } = params
  const page = Math.max(1, parseInt(params.page ?? '1'))

  // Build where clause
  const where: any = { isActive: true, deletedAt: null }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ]
  }
  if (category) {
    where.category = { slug: category }
  }
  if (filter === 'fresh') where.isFresh = true
  if (filter === 'bestseller') where.isBestSeller = true
  if (filter === 'featured') where.isFeatured = true
  if (filter === 'deals') where.discount = { gt: 0 }

  // Sort
  let orderBy: any = [{ isFeatured: 'desc' }, { sortOrder: 'asc' }]
  if (sort === 'price_asc') orderBy = [{ basePrice: 'asc' }]
  if (sort === 'price_desc') orderBy = [{ basePrice: 'desc' }]
  if (sort === 'newest') orderBy = [{ createdAt: 'desc' }]
  if (sort === 'discount') orderBy = [{ discount: 'desc' }]

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true } },
        images: { select: { url: true, isPrimary: true }, orderBy: { sortOrder: 'asc' } },
        reviews: { select: { rating: true }, where: { status: 'APPROVED' } },
      },
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
  ])

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const mappedProducts = products.map(p => ({
    ...p,
    avgRating: p.reviews.length > 0
      ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
      : undefined,
    reviewCount: p.reviews.length,
  }))

  const buildURL = (overrides: Record<string, string | undefined>) => {
    const merged = { q, category, filter, sort, page: String(page), ...overrides }
    const qs = Object.entries(merged)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
      .join('&')
    return `/shop${qs ? '?' + qs : ''}`
  }

  return (
    <div className="container">
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem',
      }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            {q ? `Results for "${q}"` : filter === 'fresh' ? 'Fresh Today' : filter === 'bestseller' ? 'Bestsellers' : filter === 'deals' ? 'Deals & Offers' : 'All Products'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {total} product{total !== 1 ? 's' : ''} found
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Quick filters */}
          {[
            { label: 'All', filter: undefined },
            { label: '🌿 Fresh', filter: 'fresh' },
            { label: '⭐ Bestsellers', filter: 'bestseller' },
            { label: '🔥 Deals', filter: 'deals' },
          ].map(({ label, filter: f }) => (
            <Link
              key={label}
              href={buildURL({ filter: f, page: '1' })}
              className="btn btn-sm"
              style={{
                background: filter === f ? 'var(--primary)' : 'white',
                color: filter === f ? 'white' : 'var(--text-secondary)',
                border: `1px solid ${filter === f ? 'var(--primary)' : 'var(--border)'}`,
              }}
            >
              {label}
            </Link>
          ))}

          <SortSelect value={sort} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Sidebar */}
        <aside style={{
          width: 220, flexShrink: 0, position: 'sticky', top: 'calc(var(--nav-height) + 1rem)',
        }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <SlidersHorizontal size={16} color="var(--primary)" />
              Categories
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <Link
                href={buildURL({ category: undefined, page: '1' })}
                style={{
                  padding: '0.5rem 0.625rem', borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem', fontWeight: 500,
                  background: !category ? 'var(--primary-50)' : 'transparent',
                  color: !category ? 'var(--primary-dark)' : 'var(--text-secondary)',
                  transition: 'var(--transition)',
                  display: 'flex', justifyContent: 'space-between',
                }}
              >
                <span>All</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{total}</span>
              </Link>
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  href={buildURL({ category: cat.slug, page: '1' })}
                  style={{
                    padding: '0.5rem 0.625rem', borderRadius: 'var(--radius-md)',
                    fontSize: '0.875rem', fontWeight: 500,
                    background: category === cat.slug ? 'var(--primary-50)' : 'transparent',
                    color: category === cat.slug ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    transition: 'var(--transition)',
                    display: 'flex', justifyContent: 'space-between',
                  }}
                >
                  <span>{cat.name}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cat._count.products}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main grid */}
        <div style={{ flex: 1 }}>
          {mappedProducts.length === 0 ? (
            <div style={{
              background: 'white', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)', padding: '3rem',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>No products found</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Try adjusting your search or filters
              </p>
              <Link href="/shop" className="btn btn-primary btn-sm">Clear Filters</Link>
            </div>
          ) : (
            <>
              <div className="grid-4">
                {mappedProducts.map(p => (
                  <ProductCard key={p.id} product={p as any} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{
                  display: 'flex', justifyContent: 'center', gap: '0.5rem',
                  marginTop: '2.5rem',
                }}>
                  {page > 1 && (
                    <Link href={buildURL({ page: String(page - 1) })} className="btn btn-outline btn-sm">
                      ← Prev
                    </Link>
                  )}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => Math.abs(p - page) <= 2)
                    .map(p => (
                      <Link
                        key={p}
                        href={buildURL({ page: String(p) })}
                        className="btn btn-sm"
                        style={{
                          background: p === page ? 'var(--primary)' : 'white',
                          color: p === page ? 'white' : 'var(--text-secondary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {p}
                      </Link>
                    ))}
                  {page < totalPages && (
                    <Link href={buildURL({ page: String(page + 1) })} className="btn btn-outline btn-sm">
                      Next →
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
