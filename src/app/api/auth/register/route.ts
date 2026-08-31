import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api'

// POST /api/auth/register
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, firstName, lastName, email, phone, password } = body

    const resolvedFirstName = firstName ?? name?.split(' ')[0] ?? ''
    const resolvedLastName = lastName ?? name?.split(' ').slice(1).join(' ') ?? ''
    const resolvedName = name ?? `${resolvedFirstName} ${resolvedLastName}`.trim()

    if (!resolvedFirstName || !password) {
      return apiError('Name and password are required')
    }
    if (!email && !phone) {
      return apiError('Email or phone number is required')
    }
    if (password.length < 8) {
      return apiError('Password must be at least 8 characters')
    }

    // Check existing user
    if (email) {
      const existing = await prisma.user.findUnique({ where: { email } })
      if (existing) return apiError('An account with this email already exists', 409)
    }
    if (phone) {
      const existing = await prisma.user.findUnique({ where: { phone } })
      if (existing) return apiError('An account with this phone number already exists', 409)
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name: resolvedName,
        email: email || undefined,
        phone: phone || undefined,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
        customer: {
          create: {
            firstName: resolvedFirstName,
            lastName: resolvedLastName,
            email: email || undefined,
            phone: phone || undefined,
          },
        },
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    })

    return apiSuccess(user, 'Account created successfully', undefined, 201)
  } catch (err: any) {
    console.error('Register error:', err)
    if (err?.code === 'P2002') return apiError('Email or phone already in use', 409)
    return apiError('Registration failed. Please try again.', 500)
  }
}
