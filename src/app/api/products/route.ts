import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError, getPaginationParams, buildPagination } from '@/lib/api'

// GET /api/products - List products with search, filter, pagination
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, skip } = getPaginationParams(req)

    const search = searchParams.get('search') || ''
    const categorySlug = searchParams.get('category') || ''
    const minPrice = parseFloat(searchParams.get('minPrice') || '0')
    const maxPrice = parseFloat(searchParams.get('maxPrice') || '999999')
    const isFresh = searchParams.get('fresh')
    const isFrozen = searchParams.get('frozen')
    const featured = searchParams.get('featured')
    const bestSeller = searchParams.get('bestSeller')
    const freshToday = searchParams.get('freshToday')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortDir = (searchParams.get('sortDir') || 'desc') as 'asc' | 'desc'

    const where: any = {
      isActive: true,
      deletedAt: null,
      basePrice: { gte: minPrice, lte: maxPrice },
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { description: { contains: search } },
        { barcode: { contains: search } },
      ]
    }

    if (categorySlug) {
      where.category = { slug: categorySlug }
    }

    if (isFresh === 'true') where.isFresh = true
    if (isFrozen === 'true') where.isFrozen = true
    if (featured === 'true') where.isFeatured = true
    if (bestSeller === 'true') where.isBestSeller = true
    if (freshToday === 'true') where.isFreshToday = true

    const orderBy: any = {}
    if (['name', 'basePrice', 'createdAt', 'sortOrder'].includes(sortBy)) {
      orderBy[sortBy] = sortDir
    } else {
      orderBy.createdAt = 'desc'
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' }, take: 3 },
          variants: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
          inventory: { select: { currentStock: true, isOutOfStock: true } },
          reviews: {
            where: { status: 'APPROVED' },
            select: { rating: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ])

    const productsWithRating = products.map((p) => {
      const ratings = p.reviews.map((r) => r.rating)
      const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0
      return { ...p, avgRating: Math.round(avgRating * 10) / 10, reviewCount: ratings.length }
    })

    return apiSuccess(productsWithRating, undefined, buildPagination(page, limit, total))
  } catch (err) {
    console.error('Products GET error:', err)
    return apiError('Failed to fetch products', 500)
  }
}

// POST /api/products - Create product (Admin/Manager)
export async function POST(req: NextRequest) {
  try {
    const { getServerSession } = await import('next-auth')
    const { authOptions } = await import('@/lib/auth')
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const {
      sku, name, slug, description, shortDesc, categoryId, unit, basePrice, mrp, discount,
      taxPercent, isFresh, isFrozen, origin, storageInst, cookingSugg, packagingDetail,
      isFeatured, isBestSeller, isFreshToday, isActive, seoTitle, seoDesc, seoKeywords,
      barcode, hsnCode,
    } = body

    if (!sku || !name || !slug || !categoryId || basePrice == null || mrp == null) {
      return apiError('SKU, name, slug, category, price, and MRP are required')
    }

    const existing = await prisma.product.findFirst({ where: { OR: [{ sku }, { slug }] } })
    if (existing) return apiError('Product with this SKU or slug already exists')

    const product = await prisma.product.create({
      data: {
        sku, name, slug, description, shortDesc, categoryId, unit: unit || 'kg',
        basePrice, mrp, discount: discount || 0, taxPercent: taxPercent || 5,
        isFresh: isFresh ?? true, isFrozen: isFrozen ?? false,
        origin, storageInst, cookingSugg, packagingDetail,
        isFeatured: isFeatured ?? false, isBestSeller: isBestSeller ?? false,
        isFreshToday: isFreshToday ?? false, isActive: isActive ?? true,
        seoTitle, seoDesc, seoKeywords, barcode, hsnCode,
        inventory: {
          create: { currentStock: 0, openingStock: 0, lowStockAlert: 2, isOutOfStock: true },
        },
      },
      include: { category: true, images: true, variants: true, inventory: true },
    })

    return apiSuccess(product, 'Product created successfully')
  } catch (err) {
    console.error('Product POST error:', err)
    return apiError('Failed to create product', 500)
  }
}
