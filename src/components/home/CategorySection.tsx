import Link from 'next/link'
import { prisma } from '@/lib/prisma'

async function getCategories() {
  return prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: 'asc' },
    take: 8,
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  })
}

const CATEGORY_ICONS: Record<string, string> = {
  fish:   '🐟', prawns: '🦐', crabs: '🦀', lobster: '🦞',
  squid:  '🐙', oysters: '🦪', mussels: '🐚', clams: '🐌',
  salmon: '🐠', tuna: '🐡', shrimp: '🦐', scallops: '🌊',
}

function getCategoryIcon(name: string) {
  const key = name.toLowerCase().split(' ')[0]
  return CATEGORY_ICONS[key] ?? '🌊'
}

export async function CategorySection() {
  const categories = await getCategories()

  return (
    <section style={{ padding: '4rem 0 3rem' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Everything from the ocean, sorted for you</p>
          </div>
          <Link href="/shop" className="btn btn-outline btn-sm">View All →</Link>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
          gap: '1rem',
        }}>
          {categories.length > 0 ? categories.map((cat, i) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="category-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '1.25rem 0.75rem',
                borderRadius: 'var(--radius-lg)',
                background: 'white',
                border: '1.5px solid var(--border)',
                gap: '0.625rem',
                transition: 'var(--transition)',
                textDecoration: 'none',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              <div style={{
                width: 60, height: 60,
                borderRadius: '50%',
                background: `hsl(${(i * 37 + 185) % 360}, 60%, 95%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.75rem',
              }}>
                {getCategoryIcon(cat.name)}
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.3 }}>
                  {cat.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {cat._count.products} items
                </div>
              </div>
            </Link>
          )) : (
            // Demo categories when DB is empty
            ['Fish', 'Prawns', 'Crabs', 'Lobster', 'Squid', 'Oysters', 'Mussels', 'Scallops'].map((name, i) => (
              <Link
                key={name}
                href={`/shop?category=${name.toLowerCase()}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  padding: '1.25rem 0.75rem', borderRadius: 'var(--radius-lg)',
                  background: 'white', border: '1.5px solid var(--border)',
                  gap: '0.625rem', transition: 'var(--transition)', boxShadow: 'var(--shadow-xs)',
                }}
              >
                <div style={{
                  width: 60, height: 60, borderRadius: '50%',
                  background: `hsl(${(i * 37 + 185) % 360}, 60%, 95%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem',
                }}>
                  {getCategoryIcon(name)}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Shop now →</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
