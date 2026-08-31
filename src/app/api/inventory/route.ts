import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/inventory - List inventory with low stock filters
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    if (!['ADMIN', 'MANAGER', 'STAFF'].includes(role)) return apiError('Insufficient permissions', 403)

    const items = await prisma.inventory.findMany({
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            unit: true,
            basePrice: true,
            category: { select: { name: true } },
          },
        },
      },
      orderBy: { currentStock: 'asc' },
    })

    return apiSuccess(items)
  } catch (err) {
    console.error('Inventory GET error:', err)
    return apiError('Failed to fetch inventory', 500)
  }
}

// POST /api/inventory - Stock adjustment / Stock In
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    const userId = (session.user as any).id
    if (!['ADMIN', 'MANAGER'].includes(role)) return apiError('Insufficient permissions', 403)

    const body = await req.json()
    const { productId, type, quantity, reason } = body

    if (!productId || !type || quantity == null) {
      return apiError('Product ID, type, and quantity are required')
    }

    const qty = Number(quantity)
    const inv = await prisma.inventory.findUnique({ where: { productId } })
    if (!inv) return apiError('Inventory record not found', 404)

    let newStock = inv.currentStock
    if (['STOCK_IN', 'ADJUSTMENT_ADD'].includes(type)) {
      newStock += qty
    } else if (['STOCK_OUT', 'WASTAGE', 'ADJUSTMENT_SUB'].includes(type)) {
      newStock = Math.max(0, newStock - qty)
    } else if (type === 'SET_STOCK') {
      newStock = Math.max(0, qty)
    }

    const updated = await prisma.$transaction(async (tx) => {
      const invUpdated = await tx.inventory.update({
        where: { productId },
        data: {
          currentStock: newStock,
          isOutOfStock: newStock <= 0,
          lastRestocked: ['STOCK_IN', 'ADJUSTMENT_ADD'].includes(type) ? new Date() : undefined,
        },
      })

      await tx.stockMovement.create({
        data: {
          productId,
          type,
          quantity: qty,
          reason,
          performedBy: userId,
        },
      })

      return invUpdated
    })

    return apiSuccess(updated, 'Stock updated successfully')
  } catch (err) {
    console.error('Inventory POST error:', err)
    return apiError('Failed to adjust stock', 500)
  }
}
