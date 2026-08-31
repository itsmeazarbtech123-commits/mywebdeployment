import { Suspense } from 'react'
import { Metadata } from 'next'
import { ShopContent } from '@/components/shop/ShopContent'
import { ProductCardSkeleton } from '@/components/ProductCard'

export const metadata: Metadata = {
  title: 'Shop Fresh Seafood',
  description: 'Browse our full range of fresh fish, prawns, crabs, lobster and more. Filter by category, price and freshness.',
}

interface Props {
  searchParams: Promise<{ q?: string; category?: string; filter?: string; page?: string; sort?: string }>
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams
  return (
    <div style={{ padding: '2rem 0 4rem' }}>
      <Suspense fallback={
        <div className="container">
          <div style={{ height: 40, marginBottom: '2rem' }}>
            <div className="skeleton" style={{ height: '100%', width: 300 }} />
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div className="skeleton" style={{ width: 240, height: 500, borderRadius: 'var(--radius-xl)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div className="grid-4">
                {Array.from({ length: 12 }, (_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            </div>
          </div>
        </div>
      }>
        <ShopContent params={params} />
      </Suspense>
    </div>
  )
}
