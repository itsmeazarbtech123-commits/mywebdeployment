import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/reviews
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const productId = searchParams.get('productId')

    const where: any = {}
    if (status) where.status = status
    if (productId) where.productId = productId

    const reviews = await prisma.review.findMany({
      where,
      include: {
        product: { select: { name: true, slug: true } },
        customer: { select: { firstName: true, lastName: true } },
        user: { select: { email: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return apiSuccess(reviews)
  } catch (err) {
    return apiError('Failed to fetch reviews', 500)
  }
}

// POST /api/reviews - Customer submits review
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id

    const customer = await prisma.customer.findUnique({ where: { userId } })
    if (!customer) return apiError('Customer profile not found', 404)

    const body = await req.json()
    const { productId, rating, title, body: reviewBody } = body

    if (!productId || !rating) return apiError('Product ID and rating are required')

    const review = await prisma.review.upsert({
      where: { productId_customerId: { productId, customerId: customer.id } },
      update: {
        rating: parseInt(rating),
        title,
        body: reviewBody,
        status: 'PENDING',
        updatedAt: new Date(),
      },
      create: {
        productId,
        customerId: customer.id,
        userId,
        rating: parseInt(rating),
        title,
        body: reviewBody,
        status: 'PENDING',
      },
    })

    return apiSuccess(review, 'Review submitted for moderation')
  } catch (err) {
    return apiError('Failed to submit review', 500)
  }
}

// PATCH /api/reviews - Admin approve / hide review
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const { id, status } = body

    if (!id || !status) return apiError('id and status are required')

    const review = await prisma.review.update({
      where: { id },
      data: { status },
    })

    return apiSuccess(review, `Review marked as ${status}`)
  } catch (err) {
    return apiError('Failed to update review status', 500)
  }
}

// DELETE /api/reviews?id=...
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return apiError('id required')

    await prisma.review.delete({ where: { id } })
    return apiSuccess({ id }, 'Review deleted')
  } catch (err) {
    return apiError('Failed to delete review', 500)
  }
}
