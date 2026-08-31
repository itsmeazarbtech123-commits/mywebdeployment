import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError, requireAuth } from '@/lib/api'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

async function getOrCreateCart(customerId: string) {
  let cart = await prisma.cart.findFirst({
    where: { customerId },
    include: {
      items: {
        include: {
          product: { include: { images: { take: 1 }, inventory: true } },
          variant: true,
          cleaningOption: true,
        },
      },
      coupon: true,
    },
  })
  if (!cart) {
    cart = await prisma.cart.create({
      data: { customerId },
      include: {
        items: {
          include: {
            product: { include: { images: { take: 1 }, inventory: true } },
            variant: true,
            cleaningOption: true,
          },
        },
        coupon: true,
      },
    })
  }
  return cart
}

function calcCartTotals(cart: any) {
  let subtotal = 0
  let cleaningCharge = 0
  for (const item of cart.items) {
    const unitPrice = item.variant ? item.variant.price : item.product.basePrice
    subtotal += unitPrice * item.quantity
    cleaningCharge += (item.cleaningOption?.additionalCost || 0)
  }

  let discount = 0
  if (cart.coupon) {
    if (cart.coupon.type === 'FLAT') {
      discount = subtotal >= cart.coupon.minOrderAmount ? cart.coupon.discountValue : 0
    } else {
      discount = subtotal >= cart.coupon.minOrderAmount
        ? Math.min(
            (subtotal * cart.coupon.discountValue) / 100,
            cart.coupon.maxDiscount || Infinity
          )
        : 0
    }
  }

  const deliveryCharge = subtotal >= 700 ? 0 : 49
  const taxableAmount = subtotal - discount + cleaningCharge
  const tax = Math.round(taxableAmount * 0.05 * 100) / 100
  const grandTotal = taxableAmount + deliveryCharge + tax

  return { subtotal, discount, cleaningCharge, deliveryCharge, tax, grandTotal }
}

// GET /api/cart
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id
    const customer = await prisma.customer.findUnique({ where: { userId } })
    if (!customer) return apiError('Customer profile not found', 404)

    const cart = await getOrCreateCart(customer.id)
    const totals = calcCartTotals(cart)
    return apiSuccess({ ...cart, ...totals })
  } catch (err) {
    console.error('Cart GET error:', err)
    return apiError('Failed to fetch cart', 500)
  }
}

// POST /api/cart - Add item
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id
    const customer = await prisma.customer.findUnique({ where: { userId } })
    if (!customer) return apiError('Customer profile not found', 404)

    const { productId, variantId, cleaningOptionId, quantity } = await req.json()
    if (!productId) return apiError('Product ID required')

    const product = await prisma.product.findUnique({ where: { id: productId, isActive: true } })
    if (!product) return apiError('Product not found')

    const inv = await prisma.inventory.findUnique({ where: { productId } })
    if (inv?.isOutOfStock) return apiError('Product is out of stock')

    const cart = await getOrCreateCart(customer.id)

    // Check if same item exists
    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId, variantId: variantId || null, cleaningOptionId: cleaningOptionId || null },
    })

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + (quantity || 1) },
      })
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, variantId: variantId || null, cleaningOptionId: cleaningOptionId || null, quantity: quantity || 1 },
      })
    }

    const updated = await getOrCreateCart(customer.id)
    return apiSuccess({ ...updated, ...calcCartTotals(updated) }, 'Item added to cart')
  } catch (err) {
    console.error('Cart POST error:', err)
    return apiError('Failed to add item to cart', 500)
  }
}

// PATCH /api/cart - Update item / Apply coupon
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id
    const customer = await prisma.customer.findUnique({ where: { userId } })
    if (!customer) return apiError('Customer profile not found', 404)

    const body = await req.json()
    const { action, cartItemId, quantity, couponCode } = body
    const cart = await getOrCreateCart(customer.id)

    if (action === 'update_qty' && cartItemId) {
      if (quantity <= 0) {
        await prisma.cartItem.delete({ where: { id: cartItemId, cartId: cart.id } })
      } else {
        await prisma.cartItem.update({ where: { id: cartItemId, cartId: cart.id }, data: { quantity } })
      }
    }

    if (action === 'apply_coupon' && couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase(), isActive: true } })
      if (!coupon) return apiError('Invalid or expired coupon code')
      if (coupon.expiresAt && coupon.expiresAt < new Date()) return apiError('Coupon has expired')
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) return apiError('Coupon usage limit reached')
      await prisma.cart.update({ where: { id: cart.id }, data: { couponId: coupon.id } })
    }

    if (action === 'remove_coupon') {
      await prisma.cart.update({ where: { id: cart.id }, data: { couponId: null } })
    }

    const updated = await getOrCreateCart(customer.id)
    return apiSuccess({ ...updated, ...calcCartTotals(updated) }, 'Cart updated')
  } catch (err) {
    console.error('Cart PATCH error:', err)
    return apiError('Failed to update cart', 500)
  }
}

// DELETE /api/cart - Remove item
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return apiError('Authentication required', 401)
    const userId = (session.user as any).id
    const customer = await prisma.customer.findUnique({ where: { userId } })
    if (!customer) return apiError('Customer profile not found', 404)

    const { searchParams } = new URL(req.url)
    const cartItemId = searchParams.get('itemId')
    const clearAll = searchParams.get('clearAll')

    const cart = await prisma.cart.findFirst({ where: { customerId: customer.id } })
    if (!cart) return apiError('Cart not found', 404)

    if (clearAll === 'true') {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
      await prisma.cart.update({ where: { id: cart.id }, data: { couponId: null } })
    } else if (cartItemId) {
      await prisma.cartItem.delete({ where: { id: cartItemId, cartId: cart.id } })
    }

    const updated = await getOrCreateCart(customer.id)
    return apiSuccess({ ...updated, ...calcCartTotals(updated) }, 'Cart updated')
  } catch (err) {
    console.error('Cart DELETE error:', err)
    return apiError('Failed to update cart', 500)
  }
}
