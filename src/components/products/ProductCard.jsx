import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ShoppingCart, Star } from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import {
  formatPrice,
  getGroupForProduct,
  getStockStatus,
} from '../../utils/catalog'
import { categoryIcons, fallbackCategoryIcon } from './categoryIcons'

function ProductCard({ product }) {
  const { addItem } = useCart()
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [added, setAdded] = useState(false)
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const group = getGroupForProduct(product)
  const FallbackIcon = categoryIcons[group?.id] ?? fallbackCategoryIcon
  const stock = getStockStatus(product.stock)
  const hasRating = typeof product.rating === 'number'
  const canAdd = product.stock > 0

  const handleAdd = () => {
    if (!canAdd) return

    addItem(product)
    setAdded(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setAdded(false), 1600)
  }

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link
          to={`/product/${product.id}`}
          className="product-card__media-link"
          aria-label={`View ${product.name}`}
          tabIndex={-1}
        >
          <span className="product-card__fallback">
            <span className="product-card__fallback-icon" aria-hidden="true">
              <FallbackIcon size={34} strokeWidth={1.8} />
            </span>
            <span className="product-card__fallback-text">
              {product.category}
            </span>
          </span>
          {product.image && !imageFailed && (
            <img
              className={`product-card__image${imageLoaded ? ' is-loaded' : ''}`}
              src={product.image}
              alt={product.name}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
            />
          )}
        </Link>
        {product.badge && (
          <span className="product-card__badge">{product.badge}</span>
        )}
      </div>

      <div className="product-card__body">
        <p className="product-card__brand">{product.brand}</p>
        <h3 className="product-card__name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        {hasRating && (
          <p
            className="product-card__rating"
            aria-label={`Rated ${product.rating} out of 5 from ${product.reviews} reviews`}
          >
            <Star size={16} fill="currentColor" aria-hidden="true" />
            <strong>{product.rating.toFixed(1)}</strong>
            <span>({product.reviews})</span>
          </p>
        )}

        <p className={`product-card__stock product-card__stock--${stock.tone}`}>
          <span className="stock-dot" aria-hidden="true" />
          {stock.label}
        </p>

        <div className="product-card__footer">
          <div className="product-card__pricing">
            <span className="product-card__price">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="product-card__old-price">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            className={`product-card__add${added ? ' is-added' : ''}`}
            onClick={handleAdd}
            disabled={!canAdd}
            aria-label={
              canAdd
                ? `Add ${product.name} to cart`
                : `${product.name} is out of stock`
            }
          >
            {added ? (
              <Check size={17} strokeWidth={2.6} aria-hidden="true" />
            ) : (
              <ShoppingCart size={17} strokeWidth={2.4} aria-hidden="true" />
            )}
            <span>{added ? 'Added' : canAdd ? 'Add to cart' : 'Sold out'}</span>
          </button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {added ? `${product.name} added to cart` : ''}
      </span>
    </article>
  )
}

export default ProductCard
