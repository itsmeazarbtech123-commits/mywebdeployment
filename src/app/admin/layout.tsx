import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/login?callbackUrl=/admin')

  const role = (session.user as any).role
  if (!['ADMIN', 'MANAGER', 'STAFF'].includes(role)) {
    redirect('/?error=unauthorized')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--gray-50)' }}>
      <AdminSidebar role={role} userName={session.user.name ?? 'Admin'} userEmail={session.user.email ?? ''} />
      <main style={{
        flex: 1,
        marginLeft: 'var(--sidebar-width)',
        paddingTop: 'var(--nav-height)',
        minHeight: '100vh',
        overflow: 'auto',
      }}>
        <div style={{ padding: '2rem' }}>
          {children}
        </div>
      </main>
    </div>
  )
}
