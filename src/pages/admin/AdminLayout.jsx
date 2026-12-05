import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import {
  Boxes,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldAlert,
  Tags,
  Truck,
} from 'lucide-react'
import LoadingPanel from '../../components/common/LoadingPanel'
import { useAuth } from '../../hooks/useAuth'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/brands', label: 'Brands', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: Truck },
]

function AdminLayout() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  if (loading) {
    return (
      <section className="container section admin-page">
        <LoadingPanel title="Checking admin access" message="One moment…" />
      </section>
    )
  }

  if (!user) {
    return <Navigate to="/login?next=/admin" replace />
  }

  if (user.role !== 'ADMIN') {
    return (
      <section className="container section admin-page">
        <div className="card empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <ShieldAlert size={38} strokeWidth={1.8} />
          </span>
          <h1>Admin access only</h1>
          <p>
            This area manages the store catalogue and orders. Your account does
            not have admin permissions.
          </p>
          <NavLink to="/" className="btn btn--primary">
            Back to the store
          </NavLink>
        </div>
      </section>
    )
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__tag">CYPHERGEAR</span>
          <strong>Admin console</strong>
          <span className="admin-sidebar__user">{user.name}</span>
        </div>
        <nav>
          <ul className="admin-nav">
            {links.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `admin-nav__link${isActive ? ' is-active' : ''}`
                  }
                >
                  <Icon size={18} strokeWidth={2.1} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="admin-sidebar__footer">
          <NavLink to="/" className="admin-nav__link">
            Back to store
          </NavLink>
          <button type="button" className="admin-nav__link" onClick={handleLogout}>
            <LogOut size={18} strokeWidth={2.1} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
