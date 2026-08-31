import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { ProductCard } from '@/components/ProductCard'
import { Timer } from 'lucide-react'

async function getDeals() {
  return prisma.product.findMany({
    where: {
      isActive: true,
      deletedAt: null,
      discount: { gt: 0 },
    },
    orderBy: { discount: 'desc' },
    take: 4,
    include: {
      category: { select: { name: true } },
      images: { select: { url: true, isPrimary: true }, orderBy: { sortOrder: 'asc' } },
    },
  })
}

export async function DealsSection() {
  const deals = await getDeals()
  if (deals.length === 0) return null

  return (
    <section style={{
      padding: '4rem 0',
      background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)',
    }}>
      <div className="container">
        <div className="section-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
              <Timer size={18} color="var(--accent)" />
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Limited Time
              </span>
            </div>
            <h2 className="section-title">Today's Best Deals</h2>
            <p className="section-subtitle">Grab these offers before they're gone!</p>
          </div>
          <Link href="/shop?filter=deals" className="btn btn-accent btn-sm">All Deals →</Link>
        </div>

        <div className="grid-4">
          {deals.map(p => (
            <ProductCard key={p.id} product={p as any} />
          ))}
        </div>
      </div>
    </section>
  )
}
