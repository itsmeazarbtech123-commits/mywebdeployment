import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/coupons
export async function GET() {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return apiSuccess(coupons)
  } catch (err) {
    return apiError('Failed to fetch coupons', 500)
  }
}

// POST /api/coupons - Create coupon (Admin/Manager)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const { code, type, discountValue, minOrderAmount, maxDiscount, usageLimit, expiresAt } = body

    if (!code || !type || discountValue == null) {
      return apiError('Code, type, and discount value are required')
    }

    const existing = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } })
    if (existing) return apiError('Coupon code already exists')

    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase(),
        type,
        discountValue: parseFloat(discountValue) || 0,
        minOrderAmount: parseFloat(minOrderAmount) || 0,
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: true,
      },
    })

    return apiSuccess(coupon, 'Coupon created successfully')
  } catch (err) {
    return apiError('Failed to create coupon', 500)
  }
}

// DELETE /api/coupons?id=...
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return apiError('id required')

    await prisma.coupon.delete({ where: { id } })
    return apiSuccess({ id }, 'Coupon deleted')
  } catch (err) {
    return apiError('Failed to delete coupon', 500)
  }
}
