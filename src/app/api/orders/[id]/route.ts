import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/orders/[id]
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id
    const role = (session.user as any).role

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        customer: { select: { firstName: true, lastName: true, phone: true, email: true, userId: true } },
        items: {
          include: {
            product: { include: { images: { take: 1 } } },
            variant: true,
            cleaningOption: true,
          },
        },
        payment: true,
        deliverySlot: true,
        deliveryArea: true,
        address: true,
        coupon: true,
        timeline: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!order) return apiError('Order not found', 404)

    // Customers can only view their own orders
    if (role === 'CUSTOMER' && order.customer.userId !== userId) {
      return apiError('Not authorized to view this order', 403)
    }

    return apiSuccess(order)
  } catch (err) {
    console.error('Order GET error:', err)
    return apiError('Failed to fetch order', 500)
  }
}

// PATCH /api/orders/[id] - Update order status
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const role = (session.user as any).role
    const userId = (session.user as any).id

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { customer: true },
    })
    if (!order) return apiError('Order not found', 404)

    const body = await req.json()
    const { status, cancelReason, paymentStatus, note } = body

    // Customers can only cancel their own pending orders
    if (role === 'CUSTOMER') {
      const customer = await prisma.customer.findUnique({ where: { userId } })
      if (order.customerId !== customer?.id) return apiError('Not authorized', 403)
      if (status !== 'CANCELLED') return apiError('Customers can only cancel orders')
      if (!['PENDING', 'CONFIRMED'].includes(order.status)) return apiError('Order cannot be cancelled at this stage')
    } else if (!['ADMIN', 'MANAGER', 'STAFF'].includes(role)) {
      return apiError('Insufficient permissions', 403)
    }

    const updateData: any = { updatedAt: new Date() }
    if (status) updateData.status = status
    if (cancelReason) updateData.cancelReason = cancelReason
    if (paymentStatus) updateData.paymentStatus = paymentStatus

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: params.id },
        data: updateData,
        include: { timeline: { orderBy: { createdAt: 'asc' } }, items: true, payment: true },
      })

      if (status) {
        await tx.orderTimeline.create({
          data: { orderId: params.id, status, note, createdBy: userId },
        })
      }

      // Restore stock on cancellation
      if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
        for (const item of (updated as any).items) {
          await tx.inventory.update({
            where: { productId: item.productId },
            data: { currentStock: { increment: item.quantity }, isOutOfStock: false },
          })
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              type: 'ORDER_RETURN',
              quantity: item.quantity,
              reference: order.orderNumber,
              reason: 'Order cancelled',
            },
          })
        }
        // Reverse customer total purchases
        await tx.customer.update({
          where: { id: order.customerId },
          data: { totalPurchases: { decrement: order.grandTotal } },
        })
      }

      return updated
    })

    return apiSuccess(updatedOrder, `Order ${status?.toLowerCase() || 'updated'} successfully`)
  } catch (err) {
    console.error('Order PATCH error:', err)
    return apiError('Failed to update order', 500)
  }
}
