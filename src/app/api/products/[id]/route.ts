import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/products/[id] (find by ID or slug)
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
        isActive: true,
        deletedAt: null,
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
        cleaningOpts: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
        inventory: true,
        reviews: {
          where: { status: 'APPROVED' },
          include: { customer: { select: { firstName: true, lastName: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    })
    if (!product) return apiError('Product not found', 404)

    const ratings = product.reviews.map((r) => r.rating)
    const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0

    return apiSuccess({
      ...product,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: ratings.length,
    })
  } catch (err) {
    console.error('Product GET error:', err)
    return apiError('Failed to fetch product', 500)
  }
}

// PATCH /api/products/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const {
      name, slug, description, shortDesc, categoryId, unit, basePrice, mrp, discount,
      taxPercent, isFresh, isFrozen, origin, storageInst, cookingSugg, packagingDetail,
      isFeatured, isBestSeller, isFreshToday, isActive, seoTitle, seoDesc, seoKeywords,
      barcode, hsnCode, stock,
    } = body

    const updateData: any = { updatedAt: new Date() }
    if (name !== undefined) updateData.name = name
    if (slug !== undefined) updateData.slug = slug
    if (description !== undefined) updateData.description = description
    if (shortDesc !== undefined) updateData.shortDesc = shortDesc
    if (categoryId !== undefined) updateData.categoryId = categoryId
    if (unit !== undefined) updateData.unit = unit
    if (basePrice !== undefined) updateData.basePrice = Number(basePrice)
    if (mrp !== undefined) updateData.mrp = Number(mrp)
    if (discount !== undefined) updateData.discount = Number(discount)
    if (taxPercent !== undefined) updateData.taxPercent = Number(taxPercent)
    if (isFresh !== undefined) updateData.isFresh = Boolean(isFresh)
    if (isFrozen !== undefined) updateData.isFrozen = Boolean(isFrozen)
    if (origin !== undefined) updateData.origin = origin
    if (storageInst !== undefined) updateData.storageInst = storageInst
    if (cookingSugg !== undefined) updateData.cookingSugg = cookingSugg
    if (packagingDetail !== undefined) updateData.packagingDetail = packagingDetail
    if (isFeatured !== undefined) updateData.isFeatured = Boolean(isFeatured)
    if (isBestSeller !== undefined) updateData.isBestSeller = Boolean(isBestSeller)
    if (isFreshToday !== undefined) updateData.isFreshToday = Boolean(isFreshToday)
    if (isActive !== undefined) updateData.isActive = Boolean(isActive)
    if (seoTitle !== undefined) updateData.seoTitle = seoTitle
    if (seoDesc !== undefined) updateData.seoDesc = seoDesc
    if (seoKeywords !== undefined) updateData.seoKeywords = seoKeywords
    if (barcode !== undefined) updateData.barcode = barcode
    if (hsnCode !== undefined) updateData.hsnCode = hsnCode

    const product = await prisma.product.update({
      where: { id: params.id },
      data: updateData,
      include: { category: true, inventory: true },
    })

    if (stock !== undefined) {
      const stockNum = Number(stock)
      await prisma.inventory.upsert({
        where: { productId: params.id },
        create: { productId: params.id, currentStock: stockNum, isOutOfStock: stockNum <= 0 },
        update: { currentStock: stockNum, isOutOfStock: stockNum <= 0 },
      })
    }

    return apiSuccess(product, 'Product updated successfully')
  } catch (err) {
    console.error('Product PATCH error:', err)
    return apiError('Failed to update product', 500)
  }
}

// DELETE /api/products/[id]
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    await prisma.product.update({
      where: { id: params.id },
      data: { isActive: false, deletedAt: new Date() },
    })

    return apiSuccess({ id: params.id }, 'Product deleted successfully')
  } catch (err) {
    console.error('Product DELETE error:', err)
    return apiError('Failed to delete product', 500)
  }
}
