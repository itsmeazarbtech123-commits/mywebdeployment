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
  if (!customer) return NextResponse.json({ addresses: [] })
  const addresses = await prisma.address.findMany({
    where: { customerId: customer.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  })
  return NextResponse.json({ addresses })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let customer = await getCustomer((session.user as any).id)
  if (!customer) {
    const user = await prisma.user.findUnique({ where: { id: (session.user as any).id } })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    customer = await prisma.customer.create({
      data: {
        userId: user.id,
        firstName: user.name?.split(' ')[0] ?? 'Customer',
        lastName: user.name?.split(' ').slice(1).join(' ') ?? '',
        email: user.email,
      },
    })
  }

  const body = await req.json()
  const { label = 'Home', firstName, lastName, phone, addressLine1, addressLine2, city, state, pincode, isDefault = false } = body

  if (!firstName || !lastName || !phone || !addressLine1 || !city || !state || !pincode) {
    return NextResponse.json({ error: 'All required fields must be filled' }, { status: 400 })
  }

  if (isDefault) {
    await prisma.address.updateMany({ where: { customerId: customer.id }, data: { isDefault: false } })
  }

  const address = await prisma.address.create({
    data: { customerId: customer.id, label, firstName, lastName, phone, addressLine1, addressLine2, city, state, pincode, isDefault },
  })
  return NextResponse.json({ address }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  const customer = await getCustomer((session.user as any).id)
  if (!customer) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await prisma.address.deleteMany({ where: { id, customerId: customer.id } })
  return NextResponse.json({ ok: true })
}
