import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'

// GET /api/categories
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: { select: { products: { where: { isActive: true, deletedAt: null } } } },
      },
    })
    return apiSuccess(categories)
  } catch (err) {
    return apiError('Failed to fetch categories', 500)
  }
}

// POST /api/categories (Admin only)
export async function POST(req: NextRequest) {
  try {
    const { getServerSession } = await import('next-auth')
    const { authOptions } = await import('@/lib/auth')
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const { name, slug, description, image, parentId, sortOrder } = body

    if (!name || !slug) return apiError('Name and slug are required')

    const existing = await prisma.category.findUnique({ where: { slug } })
    if (existing) return apiError('Category with this slug already exists')

    const category = await prisma.category.create({
      data: { name, slug, description, image, parentId, sortOrder: sortOrder || 0, isActive: true },
    })

    return apiSuccess(category, 'Category created successfully')
  } catch (err) {
    return apiError('Failed to create category', 500)
  }
}

// DELETE /api/categories (Admin only)
export async function DELETE(req: NextRequest) {
  try {
    const { getServerSession } = await import('next-auth')
    const { authOptions } = await import('@/lib/auth')
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return apiError('id parameter is required')

    await prisma.category.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    })

    return apiSuccess({ id }, 'Category deleted')
  } catch (err) {
    return apiError('Failed to delete category', 500)
  }
}
