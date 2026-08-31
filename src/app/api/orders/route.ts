import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError, getPaginationParams, buildPagination } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `OF-${timestamp}-${random}`
}

// GET /api/orders
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id
    const role = (session.user as any).role
    const { page, limit, skip } = getPaginationParams(req)
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const where: any = {}

    // Customers see only their orders
    if (role === 'CUSTOMER') {
      const customer = await prisma.customer.findUnique({ where: { userId } })
      if (!customer) return apiError('Customer profile not found', 404)
      where.customerId = customer.id
    }

    if (status) where.status = status
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { customer: { firstName: { contains: search } } },
        { customer: { phone: { contains: search } } },
      ]
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { firstName: true, lastName: true, phone: true } },
          items: { include: { product: { select: { name: true } }, variant: true } },
          payment: true,
          deliverySlot: true,
          address: true,
        },
      }),
      prisma.order.count({ where }),
    ])

    return apiSuccess(orders, undefined, buildPagination(page, limit, total))
  } catch (err) {
    console.error('Orders GET error:', err)
    return apiError('Failed to fetch orders', 500)
  }
}

// POST /api/orders - Create order from cart
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id

    const customer = await prisma.customer.findUnique({
      where: { userId },
      include: { cart: { include: { items: { include: { product: true, variant: true, cleaningOption: true } }, coupon: true } } },
    })
    if (!customer) return apiError('Customer profile not found', 404)

    const cart = customer.cart[0]
    if (!cart || cart.items.length === 0) return apiError('Your cart is empty')

    const body = await req.json()
    const { addressId, deliveryAreaId, deliverySlotId, deliveryDate, paymentMethod, notes } = body

    if (!addressId || !deliverySlotId || !paymentMethod) {
      return apiError('Address, delivery slot, and payment method are required')
    }

    // Validate delivery area
    const deliveryArea = deliveryAreaId ? await prisma.deliveryArea.findUnique({ where: { id: deliveryAreaId } }) : null

    // Calculate totals
    let subtotal = 0
    let cleaningCharge = 0
    const orderItems: any[] = []

    for (const item of cart.items) {
      const unitPrice = item.variant ? item.variant.price : item.product.basePrice
      const cleaning = item.cleaningOption?.additionalCost || 0
      const lineTotal = unitPrice * item.quantity + cleaning
      subtotal += unitPrice * item.quantity
      cleaningCharge += cleaning

      // Check stock
      const inv = await prisma.inventory.findUnique({ where: { productId: item.productId } })
      if (!inv || inv.isOutOfStock || inv.currentStock < item.quantity) {
        return apiError(`${item.product.name} is out of stock or insufficient quantity`)
      }

      orderItems.push({
        productId: item.productId,
        variantId: item.variantId,
        cleaningOptionId: item.cleaningOptionId,
        productName: item.product.name,
        variantName: item.variant?.name,
        cleaningName: item.cleaningOption?.name,
        quantity: item.quantity,
        unitPrice,
        cleaningCharge: cleaning,
        totalPrice: lineTotal,
      })
    }

    // Coupon discount
    let discount = 0
    if (cart.coupon) {
      if (cart.coupon.type === 'FLAT') {
        discount = subtotal >= cart.coupon.minOrderAmount ? cart.coupon.discountValue : 0
      } else {
        discount = subtotal >= cart.coupon.minOrderAmount
          ? Math.min((subtotal * cart.coupon.discountValue) / 100, (cart.coupon.maxDiscount || Infinity))
          : 0
      }
    }

    const deliveryCharge = deliveryArea?.deliveryCharge ?? (subtotal >= 700 ? 0 : 49)
    const taxableAmount = subtotal - discount + cleaningCharge
    const tax = Math.round(taxableAmount * 0.05 * 100) / 100
    const grandTotal = taxableAmount + deliveryCharge + tax

    // Create order
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId: customer.id,
          addressId,
          deliveryAreaId: deliveryAreaId || null,
          deliverySlotId,
          deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
          couponId: cart.couponId,
          subtotal,
          discount,
          cleaningCharge,
          deliveryCharge,
          tax,
          grandTotal,
          status: 'PENDING',
          paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PENDING',
          notes,
          items: { create: orderItems },
          timeline: { create: { status: 'PENDING', note: 'Order placed successfully' } },
          payment: {
            create: {
              method: paymentMethod,
              amount: grandTotal,
              status: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PENDING',
            },
          },
        },
        include: {
          items: { include: { product: true } },
          payment: true,
          deliverySlot: true,
          address: true,
        },
      })

      // Deduct stock
      for (const item of cart.items) {
        await tx.inventory.update({
          where: { productId: item.productId },
          data: { currentStock: { decrement: item.quantity } },
        })
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'ORDER_DEDUCTION',
            quantity: item.quantity,
            reference: newOrder.orderNumber,
            reason: 'Order placed',
          },
        })
      }

      // Update inventory out-of-stock status
      for (const item of cart.items) {
        const inv = await tx.inventory.findUnique({ where: { productId: item.productId } })
        if (inv && inv.currentStock <= 0) {
          await tx.inventory.update({ where: { productId: item.productId }, data: { isOutOfStock: true } })
        }
      }

      // Update coupon usage
      if (cart.couponId) {
        await tx.coupon.update({ where: { id: cart.couponId }, data: { usageCount: { increment: 1 } } })
      }

      // Update customer stats
      await tx.customer.update({
        where: { id: customer.id },
        data: { totalPurchases: { increment: grandTotal }, lastOrderDate: new Date() },
      })

      // Clear cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } })
      await tx.cart.update({ where: { id: cart.id }, data: { couponId: null } })

      return newOrder
    })

    return apiSuccess(order, 'Order placed successfully')
  } catch (err) {
    console.error('Order POST error:', err)
    return apiError('Failed to place order. Please try again.', 500)
  }
}
