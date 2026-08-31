import { prisma } from '@/lib/prisma'
import { BarChart3, TrendingUp, DollarSign, Package, Users, ShoppingBag } from 'lucide-react'

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

export default async function AdminReportsPage() {
  const [
    totalRevenueAgg,
    totalOrdersCount,
    totalProductsCount,
    totalCustomersCount,
    ordersByStatus,
    topProducts,
    categoriesWithCount,
  ] = await Promise.all([
    prisma.order.aggregate({
      _sum: { grandTotal: true, subtotal: true, discount: true, deliveryCharge: true },
      where: { status: { not: 'CANCELLED' } },
    }),
    prisma.order.count({ where: { status: { not: 'CANCELLED' } } }),
    prisma.product.count({ where: { isActive: true, deletedAt: null } }),
    prisma.customer.count(),
    prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
    prisma.orderItem.groupBy({
      by: ['productName'],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { totalPrice: 'desc' } },
      take: 6,
    }),
    prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      include: {
        _count: { select: { products: { where: { isActive: true, deletedAt: null } } } },
      },
    }),
  ])

  const totalRevenue = totalRevenueAgg._sum.grandTotal || 0
  const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0
  const totalDiscountGiven = totalRevenueAgg._sum.discount || 0

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <BarChart3 size={22} color="var(--primary)" /> Business Reports & Sales Analytics
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
          Live metrics on revenue, basket size, product velocity, and order fulfillment
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Gross Sales</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-dark)', marginTop: '0.35rem' }}>
            {formatPrice(totalRevenue)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginTop: '0.25rem' }}>From completed orders</div>
        </div>

        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Avg Order Value (AOV)</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.35rem' }}>
            {formatPrice(avgOrderValue)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Per active transaction</div>
        </div>

        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Promo Discounts Given</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.35rem' }}>
            {formatPrice(totalDiscountGiven)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Across all applied coupons</div>
        </div>

        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Active Customers</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#8b5cf6', marginTop: '0.35rem' }}>
            {totalCustomersCount}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Registered accounts</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Order Status Breakdown */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem' }}>Order Fulfillment Pipeline</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {ordersByStatus.map((st) => (
              <div key={st.status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{st.status.replace(/_/g, ' ')}</span>
                <span className="badge badge-primary" style={{ fontWeight: 700 }}>
                  {st._count.id} orders
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Seafood Varieties */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem' }}>Top Selling Seafood Varieties</h2>
          {topProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Sales data will populate as orders are completed.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {topProducts.map((tp) => (
                <div key={tp.productName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{tp.productName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quantity sold: {tp._sum.quantity}</div>
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--primary-dark)', fontSize: '0.95rem' }}>
                    {formatPrice(tp._sum.totalPrice || 0)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
