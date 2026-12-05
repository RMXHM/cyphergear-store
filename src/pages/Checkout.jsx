import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  MapPin,
  PackageOpen,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  User,
  Wrench,
} from 'lucide-react'
import QuantityStepper from '../components/cart/QuantityStepper'
import StatusBadge from '../components/common/StatusBadge'
import { api } from '../api/endpoints'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { formatPrice, getGroupForProduct } from '../utils/catalog'
import {
  FREE_DELIVERY_THRESHOLD,
  MOROCCAN_CITIES,
  getDeliveryFee,
  validateCustomer,
} from '../utils/checkout'
import {
  categoryIcons,
  fallbackCategoryIcon,
} from '../components/products/categoryIcons'

const STEPS = [
  { id: 'cart', label: 'Cart' },
  { id: 'details', label: 'Delivery' },
  { id: 'review', label: 'Review' },
]

function CartThumb({ item }) {
  const [failed, setFailed] = useState(false)
  const group = getGroupForProduct(item)
  const Icon = item.isBuild
    ? Wrench
    : (categoryIcons[group?.id] ?? fallbackCategoryIcon)

  return (
    <span className="cart-line__thumb" aria-hidden="true">
      <Icon size={26} strokeWidth={1.8} />
      {item.image && !failed && (
        <img src={item.image} alt="" onError={() => setFailed(true)} />
      )}
    </span>
  )
}

function orderPayload(items, customer) {
  return {
    customer: {
      name: customer.name,
      phone: customer.phone,
      city: customer.city,
      address: customer.address,
      notes: customer.notes || undefined,
    },
    items: items.map((item) =>
      item.isBuild
        ? {
            type: 'BUILD',
            parts: (item.parts ?? []).map((part) => ({
              productId: part.id,
              quantity: 1,
            })),
          }
        : {
            type: 'PRODUCT',
            productId: item.id,
            quantity: item.quantity,
          },
    ),
  }
}

function Checkout() {
  const {
    items,
    itemCount,
    subtotal,
    removeItem,
    updateQuantity,
    clearCart,
  } = useCart()
  const { user } = useAuth()

  const [step, setStep] = useState('cart')
  const [customer, setCustomer] = useState(() => ({
    name: user?.name ?? '',
    phone: '',
    city: '',
    address: '',
    notes: '',
  }))
  const [errors, setErrors] = useState({})
  const [order, setOrder] = useState(null)
  const [placing, setPlacing] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const delivery = getDeliveryFee(subtotal)
  const total = subtotal + delivery

  const stepIndex = STEPS.findIndex((entry) => entry.id === step)

  const updateField = (field, value) => {
    setCustomer((current) => ({ ...current, [field]: value }))
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  const handleDetailsSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validateCustomer(customer)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length === 0) {
      setStep('review')
    }
  }

  const handlePlaceOrder = async () => {
    if (placing) return
    setPlacing(true)
    setSubmitError(null)

    try {
      const placed = await api.createOrder(orderPayload(items, customer))
      setOrder(placed)
      setStep('confirmed')
      clearCart()
    } catch (error) {
      const fieldErrors = error?.fieldErrors ?? {}
      const mapped = {}
      Object.entries(fieldErrors).forEach(([key, message]) => {
        mapped[key.replace(/^customer\./, '')] = message
      })

      if (Object.keys(mapped).length > 0) {
        setErrors(mapped)
        setStep('details')
      }
      setSubmitError(error)
    } finally {
      setPlacing(false)
    }
  }

  const summary = useMemo(
    () => (
      <div className="checkout-summary">
        <h2 className="checkout-summary__title">Order summary</h2>
        <dl className="summary-lines">
          <div>
            <dt>
              Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>{delivery === 0 ? 'Free' : formatPrice(delivery)}</dd>
          </div>
        </dl>
        <p className="summary-total">
          <span>Total</span>
          <strong>{formatPrice(total)}</strong>
        </p>
        <p className="summary-note">
          {delivery === 0
            ? 'Free delivery applied.'
            : `Add ${formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.`}
        </p>
      </div>
    ),
    [itemCount, subtotal, delivery, total],
  )

  if (step === 'confirmed' && order) {
    const confirmedItems = order.items ?? []
    return (
      <section className="container section checkout-page">
        <div className="card order-confirmed">
          <span className="order-confirmed__icon" aria-hidden="true">
            <CircleCheck size={44} strokeWidth={1.8} />
          </span>
          <p className="mono-label">Order placed · <StatusBadge status={order.status} /></p>
          <h1>Thank you, {order.customer.name.split(' ')[0]}.</h1>
          <p className="order-confirmed__lead">
            Your order is saved and our team will call{' '}
            <strong>{order.customer.phone}</strong> to agree on a delivery time.
            Payment is cash on delivery.
          </p>

          <p className="order-reference">
            <span>Order reference</span>
            <strong>{order.reference}</strong>
          </p>

          <div className="order-confirmed__grid">
            <div>
              <h2 className="order-confirmed__subtitle">
                <MapPin size={18} strokeWidth={2.1} aria-hidden="true" />
                Delivering to
              </h2>
              <p>
                {order.customer.name}
                <br />
                {order.customer.address}
                <br />
                {order.customer.city}
              </p>
            </div>
            <div>
              <h2 className="order-confirmed__subtitle">
                <Truck size={18} strokeWidth={2.1} aria-hidden="true" />
                Delivery
              </h2>
              <p>
                Our team confirms the delivery window by phone.
                <br />
                {Number(order.deliveryFee) === 0
                  ? 'Free delivery.'
                  : `Delivery ${formatPrice(order.deliveryFee)}.`}
              </p>
            </div>
          </div>

          <ul className="order-confirmed__items">
            {confirmedItems.map((item) => (
              <li key={item.id}>
                <span>
                  {item.quantity} ×{' '}
                  {item.type === 'BUILD' ? 'Forge Lab Custom Build' : item.productName}
                </span>
                <strong>{formatPrice(item.lineTotal)}</strong>
              </li>
            ))}
          </ul>

          <p className="summary-total">
            <span>Total paid on delivery</span>
            <strong>{formatPrice(order.total)}</strong>
          </p>

          <p className="order-confirmed__note">
            This order is stored in the CYPHERGEAR database. No card details are
            collected.
          </p>

          <div className="order-confirmed__actions">
            <Link to="/explore" className="btn btn--primary">
              Continue shopping
            </Link>
            {user ? (
              <Link to="/account" className="btn btn--secondary">
                View my orders
              </Link>
            ) : (
              <Link to="/register" className="btn btn--secondary">
                Create an account
              </Link>
            )}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="container section checkout-page">
      <header className="checkout-header">
        <div>
          <p className="mono-label">Cart & checkout</p>
          <h1 className="checkout-header__title">
            {step === 'cart' && 'Your cart'}
            {step === 'details' && 'Delivery details'}
            {step === 'review' && 'Review your order'}
          </h1>
          <p className="checkout-header__lead">
            {step === 'cart' &&
              'Check your items, adjust quantities and continue to delivery.'}
            {step === 'details' &&
              'We only ask for what we need to deliver your order in Morocco. No account needed.'}
            {step === 'review' &&
              'One last look before you place the order. No payment is taken online.'}
          </p>
        </div>

        <ol className="checkout-steps" aria-label="Checkout progress">
          {STEPS.map((entry, index) => (
            <li
              key={entry.id}
              className={`checkout-step${
                index === stepIndex ? ' is-current' : ''
              }${index < stepIndex ? ' is-done' : ''}`}
              aria-current={index === stepIndex ? 'step' : undefined}
            >
              <span className="checkout-step__dot">
                {index < stepIndex ? (
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>
              {entry.label}
            </li>
          ))}
        </ol>
      </header>

      {submitError && step !== 'confirmed' && (
        <div className="card error-panel error-panel--inline" role="alert">
          <div className="error-panel__body">
            <h2>Order not placed</h2>
            <p>{submitError.message}</p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="card empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <PackageOpen size={38} strokeWidth={1.8} />
          </span>
          <h2>Your cart is empty</h2>
          <p>
            Add a product from Explore, or build a complete PC in Forge Lab and
            send it straight to checkout.
          </p>
          <div className="empty-state__actions">
            <Link to="/explore" className="btn btn--primary">
              Explore products
            </Link>
            <Link to="/forge-lab" className="btn btn--secondary">
              Open Forge Lab
            </Link>
          </div>
        </div>
      ) : step === 'cart' ? (
        <div className="checkout-layout">
          <div className="cart-lines">
            <ul className="cart-lines__list">
              {items.map((item) => (
                <li className="cart-line" key={item.id}>
                  <CartThumb item={item} />

                  <div className="cart-line__body">
                    <p className="cart-line__brand">
                      {item.isBuild ? 'Forge Lab build' : item.brand}
                    </p>
                    <h2 className="cart-line__name">
                      {item.isBuild ? (
                        item.name
                      ) : (
                        <Link to={`/product/${item.id}`}>{item.name}</Link>
                      )}
                    </h2>
                    {item.isBuild && item.parts && (
                      <ul className="cart-line__parts">
                        {item.parts.map((part) => (
                          <li key={part.category}>
                            <span>{part.label}</span>
                            {part.name}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="cart-line__unit">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  <div className="cart-line__controls">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(next) => updateQuantity(item.id, next)}
                      max={item.isBuild ? 1 : Math.max(1, item.stock ?? 99)}
                      label={`Quantity for ${item.name}`}
                    />
                    <button
                      type="button"
                      className="cart-line__remove"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 size={16} strokeWidth={2.2} aria-hidden="true" />
                      Remove
                    </button>
                  </div>

                  <p className="cart-line__total">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <Link to="/explore" className="back-link">
              <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
              Continue shopping
            </Link>
          </div>

          <aside className="checkout-aside">
            <div className="card checkout-summary-card">
              {summary}
              <button
                type="button"
                className="btn btn--primary checkout-next"
                onClick={() => setStep('details')}
              >
                Continue to delivery
                <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <p className="checkout-aside__note">
                <ShieldCheck size={16} strokeWidth={2.1} aria-hidden="true" />
                2-year warranty and 7-day returns on every order.
              </p>
            </div>
          </aside>
        </div>
      ) : step === 'details' ? (
        <div className="checkout-layout">
          <form
            className="card checkout-form"
            onSubmit={handleDetailsSubmit}
            noValidate
          >
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="customer-name">
                  <User size={16} strokeWidth={2.1} aria-hidden="true" />
                  Full name
                </label>
                <input
                  id="customer-name"
                  type="text"
                  autoComplete="name"
                  value={customer.name}
                  onChange={(event) => updateField('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  placeholder="Yassine El Amrani"
                />
                {errors.name && (
                  <p className="form-error" id="name-error">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="customer-phone">
                  <Phone size={16} strokeWidth={2.1} aria-hidden="true" />
                  Phone number
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={customer.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  placeholder="0612345678"
                />
                {errors.phone && (
                  <p className="form-error" id="phone-error">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="customer-city">
                  <MapPin size={16} strokeWidth={2.1} aria-hidden="true" />
                  City
                </label>
                <input
                  id="customer-city"
                  type="text"
                  autoComplete="address-level2"
                  list="moroccan-cities"
                  value={customer.city}
                  onChange={(event) => updateField('city', event.target.value)}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? 'city-error' : undefined}
                  placeholder="Casablanca"
                />
                <datalist id="moroccan-cities">
                  {MOROCCAN_CITIES.map((city) => (
                    <option value={city} key={city} />
                  ))}
                </datalist>
                {errors.city && (
                  <p className="form-error" id="city-error">
                    {errors.city}
                  </p>
                )}
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="customer-address">
                  <MapPin size={16} strokeWidth={2.1} aria-hidden="true" />
                  Delivery address
                </label>
                <textarea
                  id="customer-address"
                  rows={3}
                  autoComplete="street-address"
                  value={customer.address}
                  onChange={(event) => updateField('address', event.target.value)}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={
                    errors.address ? 'address-error' : 'address-hint'
                  }
                  placeholder="Street, building number, apartment, neighbourhood"
                />
                <p className="form-hint" id="address-hint">
                  Include a landmark or floor number to help the courier.
                </p>
                {errors.address && (
                  <p className="form-error" id="address-error">
                    {errors.address}
                  </p>
                )}
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="customer-notes">Order notes (optional)</label>
                <textarea
                  id="customer-notes"
                  rows={2}
                  value={customer.notes}
                  onChange={(event) => updateField('notes', event.target.value)}
                  placeholder="Delivery instructions, preferred time, gift note…"
                />
                {errors.notes && (
                  <p className="form-error" id="notes-error">
                    {errors.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="checkout-form__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setStep('cart')}
              >
                <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
                Back to cart
              </button>
              <button type="submit" className="btn btn--primary">
                Review order
                <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>
          </form>

          <aside className="checkout-aside">
            <div className="card checkout-summary-card">{summary}</div>
          </aside>
        </div>
      ) : (
        <div className="checkout-layout">
          <div className="review-stack">
            <article className="card review-card">
              <div className="review-card__head">
                <h2>
                  <MapPin size={18} strokeWidth={2.1} aria-hidden="true" />
                  Delivery to
                </h2>
                <button
                  type="button"
                  className="review-card__edit"
                  onClick={() => setStep('details')}
                >
                  Edit
                </button>
              </div>
              <p className="review-card__body">
                <strong>{customer.name}</strong>
                <br />
                {customer.phone}
                <br />
                {customer.address}
                <br />
                {customer.city}
              </p>
              {customer.notes && (
                <p className="review-card__note">
                  Note: {customer.notes}
                </p>
              )}
            </article>

            <article className="card review-card">
              <div className="review-card__head">
                <h2>
                  <ShoppingCart size={18} strokeWidth={2.1} aria-hidden="true" />
                  Items
                </h2>
                <button
                  type="button"
                  className="review-card__edit"
                  onClick={() => setStep('cart')}
                >
                  Edit
                </button>
              </div>
              <ul className="review-items">
                {items.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
            </article>

            <div className="checkout-form__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setStep('details')}
                disabled={placing}
              >
                <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
                Back to delivery
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handlePlaceOrder}
                disabled={placing}
              >
                {placing ? 'Placing order…' : 'Place order'}
                {!placing && (
                  <Check size={19} strokeWidth={2.6} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <aside className="checkout-aside">
            <div className="card checkout-summary-card">
              {summary}
              <p className="checkout-aside__note">
                <ShieldCheck size={16} strokeWidth={2.1} aria-hidden="true" />
                Pay on delivery. No card details are collected.
              </p>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}

export default Checkout
