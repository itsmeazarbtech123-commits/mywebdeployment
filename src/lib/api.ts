import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export type Role = 'ADMIN' | 'MANAGER' | 'STAFF' | 'CUSTOMER'

export type ApiResponse<T = unknown> = {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export function apiSuccess<T>(data: T, message?: string, pagination?: ApiResponse['pagination'], status = 200): NextResponse {
  return NextResponse.json({ success: true, data, message, pagination }, { status })
}

export function apiError(message: string, status = 400): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status })
}

export async function requireAuth(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return { error: apiError('Authentication required', 401), session: null }
  }
  return { error: null, session }
}

export async function requireRole(roles: string[]) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return { error: apiError('Authentication required', 401), session: null }
  }
  const userRole = (session.user as any).role as string
  if (!roles.includes(userRole)) {
    return { error: apiError('Insufficient permissions', 403), session: null }
  }
  return { error: null, session }
}

export function getPaginationParams(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '12')))
  const skip = (page - 1) * limit
  return { page, limit, skip }
}

export function buildPagination(page: number, limit: number, total: number): ApiResponse['pagination'] {
  return { page, limit, total, totalPages: Math.ceil(total / limit) }
}

export function isAdminOrManager(role: string) {
  return role === 'ADMIN' || role === 'MANAGER'
}

export function isAdminManagerOrStaff(role: string) {
  return ['ADMIN', 'MANAGER', 'STAFF'].includes(role)
}
