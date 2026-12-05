import { Link } from 'react-router-dom'
import { AlertTriangle, Package, ShoppingBag, Truck, Wallet } from 'lucide-react'
import LoadingPanel from '../../components/common/LoadingPanel'
import ErrorPanel from '../../components/common/ErrorPanel'
import StatusBadge from '../../components/common/StatusBadge'
import { api } from '../../api/endpoints'
import { useApiResource } from '../../hooks/useApiResource'
import { formatPrice } from '../../utils/catalog'

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('fr-MA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function AdminDashboard() {
  const { data, loading, error, reload } = useApiResource(
    () => api.adminSummary(),
    [],
  )

  if (loading) {
    return <LoadingPanel title="Loading dashboard" message="Reading the latest store totals…" />
  }

  if (error || !data) {
    return <ErrorPanel title="Dashboard could not load" error={error} onRetry={reload} />
  }

  const stats = [
    {
      label: 'Products',
      value: data.productCount,
      icon: Package,
      tone: 'primary',
    },
    {
      label: 'Low stock (≤ 5)',
      value: data.lowStockCount,
      icon: AlertTriangle,
      tone: 'warning',
    },
    {
      label: 'Orders',
      value: data.orderCount,
      icon: ShoppingBag,
      tone: 'primary',
    },
    {
      label: 'Awaiting confirmation',
      value: data.placedCount,
      icon: Truck,
      tone: 'warning',
    },
    {
      label: 'Revenue (not cancelled)',
      value: formatPrice(data.revenue),
      icon: Wallet,
      tone: 'success',
    },
  ]

  return (
    <div className="admin-dashboard">
      <header className="admin-page__header">
        <div>
          <p className="admin-page__eyebrow">Overview</p>
          <h1>Store dashboard</h1>
          <p className="admin-page__lead">
            Live totals from the CYPHERGEAR database. Revenue excludes cancelled
            orders.
          </p>
        </div>
      </header>

      <div className="stat-grid">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article className={`stat-card stat-card--${tone}`} key={label}>
            <span className="stat-card__icon" aria-hidden="true">
              <Icon size={20} strokeWidth={2.1} />
            </span>
            <p className="stat-card__value">{value}</p>
            <p className="stat-card__label">{label}</p>
          </article>
        ))}
      </div>

      <section className="admin-panel card">
        <div className="admin-panel__head">
          <h2>Recent orders</h2>
          <Link to="/admin/orders" className="link-button">
            All orders
          </Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <p className="admin-empty">No orders yet. New checkouts appear here.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Placed</th>
                  <th>Status</th>
                  <th className="admin-table__num">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link to="/admin/orders">{order.reference}</Link>
                    </td>
                    <td>{order.customer.name}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="admin-table__num">{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminDashboard
