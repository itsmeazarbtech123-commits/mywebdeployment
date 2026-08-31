import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { ProductDetailClient } from '@/components/product/ProductDetailClient'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await prisma.product.findUnique({
    where: { slug, isActive: true, deletedAt: null },
    select: { name: true, seoTitle: true, seoDesc: true, shortDesc: true },
  })
  if (!product) return { title: 'Product Not Found' }
  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDesc ?? product.shortDesc ?? undefined,
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true, deletedAt: null },
    include: {
      category: true,
      images: { orderBy: { sortOrder: 'asc' } },
      variants: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
      cleaningOpts: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
      inventory: true,
      reviews: {
        where: { status: 'APPROVED' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: { select: { name: true } },
        },
      },
    },
  })

  if (!product) notFound()

  // Get related products
  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
      deletedAt: null,
    },
    take: 4,
    include: {
      category: { select: { name: true } },
      images: { select: { url: true, isPrimary: true }, orderBy: { sortOrder: 'asc' } },
    },
  })

  const avgRating = product.reviews.length > 0
    ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
    : null

  return (
    <ProductDetailClient
      product={product as any}
      related={related as any}
      avgRating={avgRating}
    />
  )
}
