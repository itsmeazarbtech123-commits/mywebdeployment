import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { ShoppingBag, Users, Package, TrendingUp, AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react'

async function getDashboardData() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const [
    totalOrders, todayOrders, pendingOrders,
    totalRevenue, todayRevenue,
    totalCustomers, newCustomers,
    totalProducts, lowStockCount,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.aggregate({ _sum: { grandTotal: true }, where: { paymentStatus: 'PAID' } }),
    prisma.order.aggregate({ _sum: { grandTotal: true }, where: { paymentStatus: 'PAID', createdAt: { gte: today } } }),
    prisma.customer.count(),
    prisma.customer.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.product.count({ where: { isActive: true, deletedAt: null } }),
    prisma.inventory.count({ where: { isOutOfStock: true } }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { firstName: true, lastName: true } },
        items: { select: { id: true } },
      },
    }),
  ])

  return {
    totalOrders, todayOrders, pendingOrders,
    totalRevenue: totalRevenue._sum.grandTotal ?? 0,
    todayRevenue: todayRevenue._sum.grandTotal ?? 0,
    totalCustomers, newCustomers,
    totalProducts, lowStockCount,
    recentOrders,
  }
}

function formatPrice(n: number) { return '₹' + n.toLocaleString('en-IN') }

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  PENDING:          { bg: '#fef3c7', color: '#92400e' },
  CONFIRMED:        { bg: '#dbeafe', color: '#1d4ed8' },
  PREPARING:        { bg: '#ede9fe', color: '#7c3aed' },
  PACKED:           { bg: '#d1fae5', color: '#065f46' },
  OUT_FOR_DELIVERY: { bg: '#fce7f3', color: '#be185d' },
  DELIVERED:        { bg: '#d1fae5', color: '#065f46' },
  CANCELLED:        { bg: '#fee2e2', color: '#991b1b' },
}

export default async function AdminDashboard() {
  const data = await getDashboardData()

  const KPI_CARDS = [
    {
      label: "Today's Orders",
      value: data.todayOrders,
      sub: `${data.totalOrders} total`,
      icon: ShoppingBag,
      color: '#0891b2',
      bg: '#ecfeff',
    },
    {
      label: "Today's Revenue",
      value: formatPrice(data.todayRevenue),
      sub: `${formatPrice(data.totalRevenue)} total paid`,
      icon: TrendingUp,
      color: '#10b981',
      bg: '#d1fae5',
    },
    {
      label: 'Customers',
      value: data.totalCustomers,
      sub: `+${data.newCustomers} this month`,
      icon: Users,
      color: '#8b5cf6',
      bg: '#ede9fe',
    },
    {
      label: 'Active Products',
      value: data.totalProducts,
      sub: data.lowStockCount > 0 ? `${data.lowStockCount} out of stock` : 'All in stock ✅',
      icon: Package,
      color: data.lowStockCount > 0 ? '#ef4444' : '#f59e0b',
      bg: data.lowStockCount > 0 ? '#fee2e2' : '#fef3c7',
    },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Alerts */}
      {data.pendingOrders > 0 && (
        <div style={{
          background: '#fef3c7', border: '1px solid #f59e0b',
          borderRadius: 'var(--radius-lg)', padding: '0.875rem 1.25rem',
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <AlertTriangle size={18} color="#d97706" />
          <span style={{ color: '#92400e', fontWeight: 600, fontSize: '0.9rem' }}>
            {data.pendingOrders} order{data.pendingOrders > 1 ? 's' : ''} awaiting confirmation
          </span>
          <Link href="/admin/orders?status=PENDING" className="btn btn-sm" style={{ marginLeft: 'auto', background: '#d97706', color: 'white', borderRadius: 8 }}>
            View Orders
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
        {KPI_CARDS.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} style={{
            background: 'white', borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)', padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>
                  {label}
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{value}</div>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={21} color={color} />
              </div>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Orders</h2>
          <Link href="/admin/orders" style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 600 }}>View All →</Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <ShoppingBag size={36} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
            <p>No orders yet</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)' }}>
                  {['Order #', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Action'].map(h => (
                    <th key={h} style={{
                      padding: '0.75rem 1rem', textAlign: 'left',
                      fontWeight: 700, fontSize: '0.75rem', color: 'var(--text-muted)',
                      textTransform: 'uppercase', letterSpacing: '0.05em',
                      borderBottom: '1px solid var(--border)',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order, i) => {
                  const statusStyle = STATUS_COLORS[order.status] ?? STATUS_COLORS.PENDING
                  return (
                    <tr key={order.id} style={{ borderBottom: i < data.recentOrders.length - 1 ? '1px solid var(--border)' : 'none' }}>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 700, fontSize: '0.875rem', color: 'var(--primary)' }}>
                        {order.orderNumber}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem' }}>
                        {order.customer.firstName} {order.customer.lastName}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        {order.items.length}
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontWeight: 700, fontSize: '0.875rem' }}>
                        {formatPrice(order.grandTotal)}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <span style={{
                          ...statusStyle,
                          padding: '0.2rem 0.625rem',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.72rem', fontWeight: 700,
                        }}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                      <td style={{ padding: '0.875rem 1rem' }}>
                        <Link href={`/admin/orders/${order.id}`} className="btn btn-sm btn-outline" style={{ fontSize: '0.75rem', padding: '0.25rem 0.625rem' }}>
                          View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
