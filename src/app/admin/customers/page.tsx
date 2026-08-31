import { prisma } from '@/lib/prisma'
import { Users, Mail, Phone, ShoppingBag, Calendar } from 'lucide-react'

function formatPrice(n: number) {
  return '₹' + n.toLocaleString('en-IN')
}

export default async function AdminCustomersPage() {
  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { email: true, role: true, createdAt: true } },
      orders: { select: { id: true, grandTotal: true, status: true } },
      addresses: { select: { city: true, state: true } },
    },
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Users size={22} color="var(--primary)" /> Registered Customers
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            {customers.length} total customer accounts and purchasing activity
          </p>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                {['Customer Name', 'Email / Phone', 'City', 'Total Orders', 'Lifetime Spend', 'Joined Date'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '0.75rem 1rem',
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No customer accounts found
                  </td>
                </tr>
              ) : (
                customers.map((c, i) => (
                  <tr key={c.id} style={{ borderBottom: i < customers.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'var(--primary-100)',
                            color: 'var(--primary-dark)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                          }}
                        >
                          {(c.firstName || 'C')[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                          {c.firstName} {c.lastName}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem' }}>
                      <div>{c.email || c.user.email}</div>
                      {c.phone && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.phone}</div>}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {c.addresses[0]?.city || '–'}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', fontWeight: 600 }}>
                      {c.orders.length} order{c.orders.length !== 1 ? 's' : ''}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 800, fontSize: '0.95rem', color: 'var(--primary-dark)' }}>
                      {formatPrice(c.totalPurchases)}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
