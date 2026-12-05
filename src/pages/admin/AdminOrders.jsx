import { useState } from 'react'
import { Search, X } from 'lucide-react'
import LoadingPanel from '../../components/common/LoadingPanel'
import ErrorPanel from '../../components/common/ErrorPanel'
import StatusBadge from '../../components/common/StatusBadge'
import { ORDER_STATUSES, statusLabel } from '../../utils/orderStatus'
import { api } from '../../api/endpoints'
import { useApiResource } from '../../hooks/useApiResource'
import { formatPrice } from '../../utils/catalog'

const TRANSITIONS = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('fr-MA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function AdminOrders() {
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [notice, setNotice] = useState(null)
  const [updating, setUpdating] = useState(false)

  const { data, loading, error, reload } = useApiResource(
    () =>
      api.adminOrders({
        status: status || undefined,
        q: appliedQuery || undefined,
      }),
    [status, appliedQuery],
  )

  const orders = data ?? []
  const selected = orders.find((order) => order.id === selectedId) ?? null

  const handleStatus = async (order, nextStatus) => {
    setUpdating(true)
    setNotice(null)
    try {
      await api.updateOrderStatus(order.id, nextStatus)
      setNotice(`${order.reference} moved to ${statusLabel(nextStatus)}.`)
      reload()
    } catch (updateError) {
      setNotice(updateError.message)
    } finally {
      setUpdating(false)
    }
  }

  const handleSearch = (event) => {
    event.preventDefault()
    setAppliedQuery(query.trim())
  }

  return (
    <div className="admin-orders">
      <header className="admin-page__header">
        <div>
          <p className="admin-page__eyebrow">Fulfilment</p>
          <h1>Orders</h1>
          <p className="admin-page__lead">
            Follow every order from Placed to Delivered. Cancelling restocks the
            products and build parts automatically.
          </p>
        </div>
      </header>

      {notice && (
        <p className="admin-notice" role="status">
          {notice}
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
            <X size={15} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </p>
      )}

      <div className="card admin-filters">
        <label className="toolbar-field" htmlFor="order-status-filter">
          <span>Status</span>
          <select
            id="order-status-filter"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((entry) => (
              <option key={entry} value={entry}>
                {statusLabel(entry)}
              </option>
            ))}
          </select>
        </label>

        <form className="search-field" onSubmit={handleSearch}>
          <Search size={18} strokeWidth={2.2} aria-hidden="true" />
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            type="search"
            value={query}
            placeholder="Reference, name or phone…"
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" className="btn btn--secondary btn--small">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingPanel title="Loading orders" message="Reading the order book…" />
      ) : error ? (
        <ErrorPanel title="Orders could not load" error={error} onRetry={reload} />
      ) : (
        <div className="admin-panel card">
          <div className="admin-panel__head">
            <h2>{orders.length} orders</h2>
          </div>

          {orders.length === 0 ? (
            <p className="admin-empty">No orders match those filters.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Placed</th>
                    <th className="admin-table__num">Items</th>
                    <th className="admin-table__num">Total</th>
                    <th>Status</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <button
                          type="button"
                          className="link-button"
                          onClick={() => setSelectedId(order.id)}
                        >
                          {order.reference}
                        </button>
                      </td>
                      <td>
                        {order.customer.name}
                        <br />
                        <span className="admin-muted">{order.customer.phone}</span>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td className="admin-table__num">{order.items?.length ?? 0}</td>
                      <td className="admin-table__num">{formatPrice(order.total)}</td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn--secondary btn--small"
                          onClick={() => setSelectedId(order.id)}
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {selected && (
        <section className="card admin-order-detail">
          <div className="admin-order-detail__head">
            <div>
              <p className="admin-page__eyebrow">Order</p>
              <h2>{selected.reference}</h2>
              <p className="admin-muted">
                Placed {formatDate(selected.createdAt)} · {selected.paymentMethod} ·{' '}
                <StatusBadge status={selected.status} />
              </p>
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={() => setSelectedId(null)}
              aria-label="Close order"
            >
              <X size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          <div className="admin-order-detail__grid">
            <div>
              <h3>Customer</h3>
              <p>
                <strong>{selected.customer.name}</strong>
                <br />
                {selected.customer.phone}
                <br />
                {selected.customer.address}
                <br />
                {selected.customer.city}
              </p>
              {selected.customer.notes && (
                <p className="admin-muted">Note: {selected.customer.notes}</p>
              )}
            </div>

            <div>
              <h3>Totals</h3>
              <dl className="admin-totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(selected.subtotal)}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>
                    {Number(selected.deliveryFee) === 0
                      ? 'Free'
                      : formatPrice(selected.deliveryFee)}
                  </dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>
                    <strong>{formatPrice(selected.total)}</strong>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <h3>Items</h3>
          <ul className="admin-order-items">
            {(selected.items ?? []).map((item) => (
              <li key={item.id}>
                <div>
                  <strong>
                    {item.quantity} ×{' '}
                    {item.type === 'BUILD' ? 'Forge Lab Custom Build' : item.productName}
                  </strong>
                  {item.type === 'BUILD' && Array.isArray(item.details?.parts) && (
                    <ul className="admin-order-parts">
                      {item.details.parts.map((part, index) => (
                        <li key={`${part.productId}-${index}`}>
                          {part.category ? `${part.category}: ` : ''}
                          {part.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span>{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="admin-order-actions">
            <span className="admin-muted">Move this order to:</span>
            {(TRANSITIONS[selected.status] ?? []).length === 0 ? (
              <span className="admin-muted">No further transitions available.</span>
            ) : (
              TRANSITIONS[selected.status].map((nextStatus) => (
                <button
                  key={nextStatus}
                  type="button"
                  className={`btn btn--small ${
                    nextStatus === 'CANCELLED' ? 'btn--danger' : 'btn--primary'
                  }`}
                  onClick={() => handleStatus(selected, nextStatus)}
                  disabled={updating}
                >
                  {statusLabel(nextStatus)}
                </button>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  )
}

export default AdminOrders
