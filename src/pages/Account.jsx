import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, PackageOpen, ShieldCheck, UserRound } from 'lucide-react'
import LoadingPanel from '../components/common/LoadingPanel'
import ErrorPanel from '../components/common/ErrorPanel'
import StatusBadge from '../components/common/StatusBadge'
import { api } from '../api/endpoints'
import { useApiResource } from '../hooks/useApiResource'
import { useAuth } from '../hooks/useAuth'
import { formatPrice } from '../utils/catalog'

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('fr-MA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function Account() {
  const { user, loading: authLoading, logout } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)
  const {
    data: orders,
    loading,
    error,
    reload,
  } = useApiResource(
    () => (user ? api.accountOrders() : Promise.resolve([])),
    [user?.id],
  )

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await logout()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  if (authLoading) {
    return (
      <section className="container section account-page">
        <LoadingPanel title="Checking your session" message="One moment…" />
      </section>
    )
  }

  if (!user) {
    return (
      <section className="container section account-page">
        <div className="card empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <UserRound size={38} strokeWidth={1.8} />
          </span>
          <h1>Your account</h1>
          <p>Sign in to see your orders, or create an account in a minute.</p>
          <div className="empty-state__actions">
            <Link to="/login?next=/account" className="btn btn--primary">
              Sign in
            </Link>
            <Link to="/register" className="btn btn--secondary">
              Create account
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="container section account-page">
      <header className="account-header">
        <div>
          <p className="mono-label">Account</p>
          <h1>{user.name}</h1>
          <p className="account-header__email">{user.email}</p>
        </div>
        <div className="account-header__actions">
          {user.role === 'ADMIN' && (
            <Link to="/admin" className="btn btn--secondary">
              <ShieldCheck size={18} strokeWidth={2.2} aria-hidden="true" />
              Admin panel
            </Link>
          )}
          <Link to="/explore" className="btn btn--primary">
            Continue shopping
          </Link>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleLogout}
            disabled={signingOut}
          >
            <LogOut size={18} strokeWidth={2.2} aria-hidden="true" />
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </header>

      <div className="account-orders">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Order history</p>
            <h2>Your orders</h2>
          </div>
        </div>

        {loading ? (
          <LoadingPanel title="Loading your orders" message="Fetching your order history…" />
        ) : error ? (
          <ErrorPanel title="Your orders could not load" error={error} onRetry={reload} />
        ) : !orders || orders.length === 0 ? (
          <div className="card empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              <PackageOpen size={34} strokeWidth={1.8} />
            </span>
            <h2>No orders yet</h2>
            <p>When you place an order, it appears here with its live status.</p>
            <Link to="/explore" className="btn btn--primary">
              Start shopping
            </Link>
          </div>
        ) : (
          <ul className="order-history">
            {orders.map((order) => (
              <li className="card order-history__card" key={order.id}>
                <div className="order-history__head">
                  <div>
                    <p className="mono-label">Order reference</p>
                    <h3>{order.reference}</h3>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <dl className="order-history__meta">
                  <div>
                    <dt>Placed</dt>
                    <dd>{formatDate(order.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>Total</dt>
                    <dd>{formatPrice(order.total)}</dd>
                  </div>
                  <div>
                    <dt>Delivery</dt>
                    <dd>{Number(order.deliveryFee) === 0 ? 'Free' : formatPrice(order.deliveryFee)}</dd>
                  </div>
                </dl>
                <ul className="order-history__items">
                  {(order.items ?? []).map((item) => (
                    <li key={item.id}>
                      <span>
                        {item.quantity} ×{' '}
                        {item.type === 'BUILD' ? 'Forge Lab Custom Build' : item.productName}
                      </span>
                      <strong>{formatPrice(item.lineTotal)}</strong>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default Account
