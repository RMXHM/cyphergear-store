import { useState } from 'react'
import { getGroupForProduct } from '../../utils/catalog'
import { categoryIcons, fallbackCategoryIcon } from './categoryIcons'
import { productArt } from './productArt'

/**
 * Product gallery with a styled fallback for every missing photo.
 * Products may expose `gallery` (array of paths); otherwise the single
 * `image` is used. A product with no usable photo still renders cleanly.
 */
function ProductGallery({ product }) {
  const images = (
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : product.image
        ? [product.image]
        : []
  ).filter(Boolean)

  const [activeIndex, setActiveIndex] = useState(0)
  const [failed, setFailed] = useState(() => new Set())
  const [loaded, setLoaded] = useState(() => new Set())

  const group = getGroupForProduct(product)
  const FallbackIcon = categoryIcons[group?.id] ?? fallbackCategoryIcon
  const activeImage = images[activeIndex]
  const showImage = activeImage && !failed.has(activeImage)
  const isLoaded = activeImage ? loaded.has(activeImage) : false

  const markFailed = (src) =>
    setFailed((current) => new Set(current).add(src))

  const markLoaded = (src) =>
    setLoaded((current) => new Set(current).add(src))

  return (
    <div className="gallery">
      <div className="gallery__stage">
        <span className="gallery__fallback">
          <img
            className="gallery__art"
            src={productArt(product)}
            alt=""
            aria-hidden="true"
          />
        </span>

        {showImage && (
          <img
            className={`gallery__image${isLoaded ? ' is-loaded' : ''}`}
            src={activeImage}
            alt={product.name}
            onLoad={() => markLoaded(activeImage)}
            onError={() => markFailed(activeImage)}
          />
        )}

        {product.badge && (
          <span className="gallery__badge">{product.badge}</span>
        )}
      </div>

      {images.length > 1 && (
        <ul className="gallery__thumbs">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                className={`gallery__thumb${index === activeIndex ? ' is-active' : ''}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-pressed={index === activeIndex}
              >
                {!failed.has(src) && (
                  <img
                    src={src}
                    alt=""
                    onError={() => markFailed(src)}
                  />
                )}
                {failed.has(src) && (
                  <FallbackIcon size={22} strokeWidth={1.8} aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ProductGallery
