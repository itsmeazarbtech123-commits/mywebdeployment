import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function getCustomer(userId: string) {
  return prisma.customer.findUnique({ where: { userId } })
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const customer = await getCustomer((session.user as any).id)
  if (!customer) return NextResponse.json({ items: [] })

  const wishlist = await prisma.wishlist.findUnique({
    where: { customerId: customer.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: { select: { name: true } },
              images: { select: { url: true, isPrimary: true }, orderBy: { sortOrder: 'asc' } },
            },
          },
        },
      },
    },
  })

  return NextResponse.json({ items: wishlist?.items ?? [] })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const customer = await getCustomer((session.user as any).id)
  if (!customer) return NextResponse.json({ error: 'Customer profile not found' }, { status: 404 })

  const { productId } = await req.json()
  if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 })

  let wishlist = await prisma.wishlist.findUnique({ where: { customerId: customer.id } })
  if (!wishlist) {
    wishlist = await prisma.wishlist.create({ data: { customerId: customer.id } })
  }

  try {
    const item = await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId },
    })
    return NextResponse.json({ item }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Already in wishlist' }, { status: 409 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const customer = await getCustomer((session.user as any).id)
  if (!customer) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { productId } = await req.json()
  const wishlist = await prisma.wishlist.findUnique({ where: { customerId: customer.id } })
  if (!wishlist) return NextResponse.json({ ok: true })

  await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id, productId },
  })
  return NextResponse.json({ ok: true })
}
