import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  PackageSearch,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react'
import ProductGallery from '../components/products/ProductGallery'
import ProductSpecs from '../components/products/ProductSpecs'
import RelatedProducts from '../components/products/RelatedProducts'
import QuantityStepper from '../components/cart/QuantityStepper'
import LoadingPanel from '../components/common/LoadingPanel'
import ErrorPanel from '../components/common/ErrorPanel'
import { api } from '../api/endpoints'
import { useApiResource } from '../hooks/useApiResource'
import { formatPrice, getGroupForProduct, getStockStatus } from '../utils/catalog'
import { FREE_DELIVERY_THRESHOLD } from '../utils/checkout'
import {
  getDiscount,
  getPurchaseState,
  isDisplayableProduct,
  purchaseBlockedLabels,
  submitAddToCart,
} from '../utils/productDetails'
import './ProductDetails.css'

const FEEDBACK_DURATION = 5000

/**
 * Product Details page.
 *
 * Integration contract (team agreement):
 *   <ProductDetails
 *     product={selectedProduct}
 *     relatedProducts={relatedProducts}
 *     onAddToCart={(product, quantity) => { ... }}
 *   />
 *
 * - `product`: the product to show. When it is not passed (undefined), the
 *   page loads the product itself from the `:id` route parameter with the
 *   existing API, so the current route keeps working unchanged.
 *   `null` or a product without id/name shows "Product unavailable".
 * - `relatedProducts`: optional; defaults to `product.related` from the API.
 * - `onAddToCart(product, quantity)`: called after the quantity is validated.
 *   It may return a promise. The page never touches the cart itself.
 */
function ProductDetails({ product, relatedProducts, onAddToCart }) {
  if (product !== undefined) {
    if (!isDisplayableProduct(product)) return <ProductUnavailable />

    return (
      <ProductDetailsView
        key={product.id}
        product={product}
        relatedProducts={relatedProducts ?? product.related}
        onAddToCart={onAddToCart}
      />
    )
  }

  return <ProductDetailsRoute relatedProducts={relatedProducts} onAddToCart={onAddToCart} />
}

/** Route adapter: reads `:id` and loads the product with the existing API. */
function ProductDetailsRoute({ relatedProducts, onAddToCart }) {
  const { id } = useParams()
  if (!id) return <ProductUnavailable />

  // Remount on id change so quantity and feedback start fresh.
  return (
    <ProductDetailsLoader
      key={id}
      id={id}
      relatedProducts={relatedProducts}
      onAddToCart={onAddToCart}
    />
  )
}

function ProductDetailsLoader({ id, relatedProducts, onAddToCart }) {
  const { data: product, loading, error, reload } = useApiResource(
    () => api.product(id),
    [id],
  )

  if (loading) {
    return (
      <ProductPageShell>
        <LoadingPanel title="Loading product" message="Fetching photos, specs and stock…" />
      </ProductPageShell>
    )
  }

  if (error) {
    if (error.status !== 404) {
      return (
        <ProductPageShell>
          <ErrorPanel title="This product could not load" error={error} onRetry={reload} />
        </ProductPageShell>
      )
    }

    return (
      <ProductMessage title="Product not found">
        No product in the catalogue matches{' '}
        <span className="mono-inline">{id}</span>. It may have been renamed or
        removed.
      </ProductMessage>
    )
  }

  if (!isDisplayableProduct(product)) return <ProductUnavailable />

  return (
    <ProductDetailsView
      product={product}
      relatedProducts={relatedProducts ?? product.related}
      onAddToCart={onAddToCart}
    />
  )
}

function ProductPageShell({ children }) {
  return <section className="container section product-page">{children}</section>
}

function ProductMessage({ title, children }) {
  return (
    <ProductPageShell>
      <div className="card empty-state">
        <span className="empty-state__icon" aria-hidden="true">
          <PackageSearch size={40} strokeWidth={1.7} />
        </span>
        <h2>{title}</h2>
        <p className="empty-state__text">{children}</p>
        <Link to="/explore" className="btn btn--primary">
          <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
          Back to Explore
        </Link>
      </div>
    </ProductPageShell>
  )
}

function ProductUnavailable() {
  return (
    <ProductMessage title="Product unavailable">
      This product&apos;s information is incomplete, so it can&apos;t be shown right now.
    </ProductMessage>
  )
}

/** Stock line shown under the price. */
function getStockDisplay(product, purchase) {
  if (product.available === false) {
    return { label: 'Unavailable', tone: 'out' }
  }
  if (purchase.stock === null) {
    return { label: 'Stock information unavailable', tone: 'low' }
  }

  const status = getStockStatus(purchase.stock)
  if (status.tone === 'in') {
    return { ...status, label: `${status.label} · ${purchase.stock} available` }
  }
  return status
}

function ProductDetailsView({ product, relatedProducts, onAddToCart }) {
  const [quantity, setQuantity] = useState(1)
  const [feedback, setFeedback] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const resetTimer = useRef(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(resetTimer.current)
    }
  }, [])

  const group = getGroupForProduct(product)
  const purchase = getPurchaseState(product)
  const stock = getStockDisplay(product, purchase)
  const discount = getDiscount(purchase.price, product.oldPrice)
  const selectedQuantity = Math.min(quantity, purchase.maxQuantity)
  const lineTotal = purchase.price !== null ? purchase.price * selectedQuantity : null

  const rating = Number(product.rating)
  const hasRating = product.rating != null && Number.isFinite(rating)
  const reviews = Number(product.reviews) || 0
  const reviewText =
    reviews > 0 ? `${reviews} ${reviews === 1 ? 'review' : 'reviews'}` : 'No reviews yet'
  const description = product.description || product.shortDescription
  const added = feedback?.type === 'success'

  const showFeedback = (next) => {
    setFeedback(next)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setFeedback(null), FEEDBACK_DURATION)
  }

  const handleQuantityChange = (next) => {
    setQuantity(next)
    if (feedback && feedback.type !== 'success') setFeedback(null)
  }

  const handleAdd = async () => {
    if (submitting) return
    setSubmitting(true)

    const result = await submitAddToCart({
      product,
      quantity: selectedQuantity,
      onAddToCart,
    })
    if (!mounted.current) return
    setSubmitting(false)

    if (result.status === 'added') {
      showFeedback({ type: 'success', quantity: result.quantity })
      setQuantity(1)
    } else if (result.status === 'not-connected') {
      showFeedback({ type: 'info', quantity: result.quantity })
    } else {
      showFeedback({ type: 'error', message: result.message })
    }
  }

  const buttonLabel = submitting
    ? 'Adding…'
    : added
      ? 'Added to cart'
      : purchase.canAdd
        ? 'Add to cart'
        : purchaseBlockedLabels[purchase.reason]

  return (
    <ProductPageShell>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />
        <Link to="/explore">Explore</Link>
        {group && (
          <>
            <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />
            <Link to={`/explore?groups=${group.id}`}>{group.name}</Link>
          </>
        )}
        <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />
        <span aria-current="page">{product.name}</span>
      </nav>

      <Link to="/explore" className="back-link">
        <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
        Back to Explore
      </Link>

      <div className="product-detail">
        <ProductGallery product={product} />

        <div className="product-detail__info">
          {product.brand && (
            <p className="product-detail__brand">
              {product.brand}
              <span aria-hidden="true"> · </span>
              <Link
                to={`/explore?brands=${encodeURIComponent(product.brand)}`}
                className="product-detail__brand-link"
              >
                More from this brand
              </Link>
            </p>
          )}

          <h1 className="product-detail__title">{product.name}</h1>

          {(product.category || hasRating) && (
            <div className="product-detail__meta">
              {product.category && (
                <Link
                  to={group ? `/explore?groups=${group.id}` : '/explore'}
                  className="product-detail__category"
                >
                  {product.category}
                </Link>
              )}
              {hasRating && (
                <span
                  className="product-detail__rating"
                  aria-label={`Rated ${rating.toFixed(1)} out of 5, ${reviewText}`}
                >
                  <Star size={16} fill="currentColor" aria-hidden="true" />
                  <strong>{rating.toFixed(1)}</strong>
                  <span>({reviewText})</span>
                </span>
              )}
            </div>
          )}

          {product.shortDescription && (
            <p className="product-detail__lead">{product.shortDescription}</p>
          )}

          <div className="product-detail__price-row">
            {purchase.price !== null ? (
              <span className="product-detail__price">
                <span className="sr-only">Current price: </span>
                {formatPrice(purchase.price)}
              </span>
            ) : (
              <span className="product-detail__price product-detail__price--unknown">
                Price unavailable
              </span>
            )}
            {discount && (
              <>
                <span className="product-detail__old-price">
                  <span className="sr-only">Previous price: </span>
                  {formatPrice(product.oldPrice)}
                </span>
                <span className="product-detail__saving">
                  Save {formatPrice(discount.amount)} (−{discount.percent}%)
                </span>
              </>
            )}
          </div>

          <p className={`product-detail__stock product-detail__stock--${stock.tone}`}>
            <span className="stock-dot" aria-hidden="true" />
            {stock.label}
            {purchase.canAdd && (
              <span className="product-detail__stock-note">Ships in 2–4 working days</span>
            )}
          </p>

          <div className="product-detail__buy">
            <div className="product-detail__qty">
              <span className="field-label" aria-hidden="true">
                Quantity
              </span>
              <QuantityStepper
                value={selectedQuantity}
                onChange={handleQuantityChange}
                max={purchase.maxQuantity}
                disabled={!purchase.canAdd || submitting}
                label={`Quantity for ${product.name}`}
              />
            </div>

            <button
              type="button"
              className={`btn btn--primary product-detail__add${added ? ' is-added' : ''}`}
              onClick={handleAdd}
              disabled={!purchase.canAdd || submitting}
              aria-busy={submitting || undefined}
            >
              {added ? (
                <Check size={19} strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <ShoppingCart size={19} strokeWidth={2.4} aria-hidden="true" />
              )}
              {buttonLabel}
            </button>
          </div>

          <div className="product-detail__buy-note" aria-live="polite">
            {feedback?.type === 'success' && (
              <span className="product-detail__success-note">
                {feedback.quantity} × {product.name} added to your cart.{' '}
                <Link to="/checkout">View cart</Link>
              </span>
            )}
            {feedback?.type === 'info' && (
              <span className="product-detail__info-note" role="status">
                Add to Cart is not connected yet, so {feedback.quantity} × {product.name}{' '}
                was not added to the cart.
              </span>
            )}
            {feedback?.type === 'error' && (
              <span className="product-detail__error-note" role="alert">
                {feedback.message}
              </span>
            )}
            {!feedback && lineTotal !== null && purchase.canAdd && (
              <span>
                Line total:{' '}
                <strong className="mono-inline">{formatPrice(lineTotal)}</strong>
              </span>
            )}
          </div>

          <ul className="product-detail__assurances">
            <li>
              <Truck size={19} strokeWidth={2.1} aria-hidden="true" />
              <span>
                Delivery across Morocco. Free over {formatPrice(FREE_DELIVERY_THRESHOLD)}.
              </span>
            </li>
            <li>
              <ShieldCheck size={19} strokeWidth={2.1} aria-hidden="true" />
              <span>2-year local warranty handled by our team.</span>
            </li>
            <li>
              <RotateCcw size={19} strokeWidth={2.1} aria-hidden="true" />
              <span>7-day returns on unused gear in original packaging.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="product-detail__panels">
        <article className="card product-panel">
          <h2 className="product-panel__title">About this product</h2>
          <p className="product-panel__text">
            {description || 'A full description is not available for this product yet.'}
          </p>
        </article>

        <ProductSpecs specs={product.specs} />
      </div>

      <RelatedProducts products={relatedProducts} />
    </ProductPageShell>
  )
}

export default ProductDetails
