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
import ProductCard from '../components/products/ProductCard'
import ProductGallery from '../components/products/ProductGallery'
import QuantityStepper from '../components/cart/QuantityStepper'
import LoadingPanel from '../components/common/LoadingPanel'
import ErrorPanel from '../components/common/ErrorPanel'
import { api } from '../api/endpoints'
import { useApiResource } from '../hooks/useApiResource'
import { useCart } from '../hooks/useCart'
import { formatPrice, getGroupForProduct, getStockStatus } from '../utils/catalog'

function ProductDetails() {
  const { id } = useParams()
  // Remount on id change so quantity and "added" state start fresh.
  return <ProductDetailsView key={id} id={id} />
}

function ProductDetailsView({ id }) {
  const { data: product, loading, error, reload } = useApiResource(
    () => api.product(id),
    [id],
  )
  const { addItem } = useCart()

  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  if (loading) {
    return (
      <section className="container section product-page">
        <LoadingPanel title="Loading product" message="Fetching photos, specs and stock…" />
      </section>
    )
  }

  if (error) {
    const notFound = error.status === 404
    if (!notFound) {
      return (
        <section className="container section product-page">
          <ErrorPanel title="This product could not load" error={error} onRetry={reload} />
        </section>
      )
    }

    return (
      <section className="container section product-page">
        <div className="card empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <PackageSearch size={40} strokeWidth={1.7} />
          </span>
          <h2>Product not found</h2>
          <p className="empty-state__text">
            No product in the catalogue matches{' '}
            <span className="mono-inline">{id}</span>. It may have been renamed
            or removed.
          </p>
          <Link to="/explore" className="btn btn--primary">
            <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
            Back to Explore
          </Link>
        </div>
      </section>
    )
  }

  if (!product) {
    return null
  }

  const related = product.related ?? []
  const group = getGroupForProduct(product)
  const stock = getStockStatus(product.stock)
  const canAdd = product.available && product.stock > 0
  const hasRating = product.rating != null
  const maxQuantity = Math.max(1, product.stock)
  const lineTotal = product.price * quantity

  const handleAdd = () => {
    if (!canAdd) return

    addItem(product, quantity)
    setAdded(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setAdded(false), 4000)
  }

  return (
    <section className="container section product-page">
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

          <h1 className="product-detail__title">{product.name}</h1>

          <div className="product-detail__meta">
            <Link
              to={`/explore?groups=${group?.id ?? ''}`}
              className="product-detail__category"
            >
              {product.category}
            </Link>
            {hasRating && (
              <span
                className="product-detail__rating"
                aria-label={`Rated ${product.rating} out of 5 from ${product.reviews} reviews`}
              >
                <Star size={16} fill="currentColor" aria-hidden="true" />
                <strong>{Number(product.rating).toFixed(1)}</strong>
                <span>({product.reviews} reviews)</span>
              </span>
            )}
          </div>

          <p className="product-detail__lead">{product.shortDescription}</p>

          <div className="product-detail__price-row">
            <span className="product-detail__price">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="product-detail__old-price">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <p
            className={`product-detail__stock product-detail__stock--${stock.tone}`}
          >
            <span className="stock-dot" aria-hidden="true" />
            {product.available ? stock.label : 'Unavailable'}
            {canAdd && (
              <span className="product-detail__stock-note">
                Ships in 2–4 working days
              </span>
            )}
          </p>

          <div className="product-detail__buy">
            <div className="product-detail__qty">
              <span className="field-label">Quantity</span>
              <QuantityStepper
                value={quantity}
                onChange={setQuantity}
                max={maxQuantity}
                disabled={!canAdd}
                label={`Quantity for ${product.name}`}
              />
            </div>

            <button
              type="button"
              className={`btn btn--primary product-detail__add${added ? ' is-added' : ''}`}
              onClick={handleAdd}
              disabled={!canAdd}
            >
              {added ? (
                <Check size={19} strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <ShoppingCart size={19} strokeWidth={2.4} aria-hidden="true" />
              )}
              {added
                ? 'Added to cart'
                : canAdd
                  ? 'Add to cart'
                  : product.available
                    ? 'Out of stock'
                    : 'Unavailable'}
            </button>
          </div>

          <div className="product-detail__buy-note" aria-live="polite">
            {added ? (
              <span>
                {quantity} × {product.name} added.{' '}
                <Link to="/checkout">View cart</Link>
              </span>
            ) : (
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
                Delivery across Morocco. Free over 1 500 MAD.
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
            {product.description ?? product.shortDescription}
          </p>
        </article>

        <article className="card product-panel">
          <h2 className="product-panel__title">Specifications</h2>
          <dl className="spec-list">
            {Object.entries(product.specs ?? {}).map(([label, value]) => (
              <div className="spec-list__row" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>
      </div>

      {related.length > 0 && (
        <section className="product-related" aria-labelledby="related-title">
          <div className="section-heading">
            <div>
              <p className="mono-label">Keep building</p>
              <h2 id="related-title">Related products</h2>
            </div>
            <Link to="/explore" className="section-heading__link">
              Browse all products
              <ChevronRight size={17} strokeWidth={2.4} aria-hidden="true" />
            </Link>
          </div>

          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </section>
  )
}

export default ProductDetails
