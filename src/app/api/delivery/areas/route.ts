import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/delivery/areas
export async function GET() {
  try {
    const areas = await prisma.deliveryArea.findMany({
      orderBy: { pincode: 'asc' },
    })
    const slots = await prisma.deliverySlot.findMany({
      orderBy: { sortOrder: 'asc' },
    })
    return apiSuccess({ areas, slots })
  } catch (err) {
    return apiError('Failed to fetch delivery settings', 500)
  }
}

// POST /api/delivery/areas - Add delivery area
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const { name, pincode, city, state, deliveryCharge, minOrderAmount, freeDeliveryMin } = body

    if (!name || !pincode || !city || !state) {
      return apiError('Name, pincode, city, and state are required')
    }

    const existing = await prisma.deliveryArea.findUnique({ where: { pincode } })
    if (existing) return apiError('Pincode already exists')

    const area = await prisma.deliveryArea.create({
      data: {
        name,
        pincode,
        city,
        state,
        deliveryCharge: parseFloat(deliveryCharge) || 0,
        minOrderAmount: parseFloat(minOrderAmount) || 0,
        freeDeliveryMin: freeDeliveryMin ? parseFloat(freeDeliveryMin) : null,
        isActive: true,
      },
    })

    return apiSuccess(area, 'Delivery area added')
  } catch (err) {
    return apiError('Failed to add delivery area', 500)
  }
}

// DELETE /api/delivery/areas?id=...
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return apiError('id required')

    await prisma.deliveryArea.delete({ where: { id } })
    return apiSuccess({ id }, 'Delivery area deleted')
  } catch (err) {
    return apiError('Failed to delete delivery area', 500)
  }
}
