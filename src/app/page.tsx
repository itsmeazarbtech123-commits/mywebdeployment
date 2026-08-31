import { Suspense } from 'react'
import { HeroSection } from '@/components/home/HeroSection'
import { CategorySection } from '@/components/home/CategorySection'
import { FeaturedProducts } from '@/components/home/FeaturedProducts'
import { WhyChooseUs } from '@/components/home/WhyChooseUs'
import { DealsSection } from '@/components/home/DealsSection'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { HowItWorks } from '@/components/home/HowItWorks'
import { ProductCardSkeleton } from '@/components/ProductCard'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <Suspense fallback={
        <section style={{ padding: '4rem 0' }}>
          <div className="container">
            <div className="section-header">
              <div>
                <div className="skeleton" style={{ height: 32, width: 220, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 18, width: 300 }} />
              </div>
            </div>
            <div className="grid-4">
              {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          </div>
        </section>
      }>
        <FeaturedProducts />
      </Suspense>
      <WhyChooseUs />
      <Suspense fallback={null}>
        <DealsSection />
      </Suspense>
      <HowItWorks />
      <TestimonialsSection />
    </>
  )
}
