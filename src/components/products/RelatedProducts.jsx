import { useId } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductCard from './ProductCard'

/**
 * Grid of related products, built on the shared ProductCard.
 * Renders nothing when the list is empty.
 */
function RelatedProducts({
  products = [],
  title = 'Related products',
  eyebrow = 'Keep building',
  browseTo = '/explore',
  browseLabel = 'Browse all products',
}) {
  const headingId = useId()
  const items = (products ?? []).filter((item) => item?.id)

  if (items.length === 0) return null

  return (
    <section className="product-related" aria-labelledby={headingId}>
      <div className="section-heading">
        <div>
          {eyebrow && <p className="mono-label">{eyebrow}</p>}
          <h2 id={headingId}>{title}</h2>
        </div>
        {browseTo && (
          <Link to={browseTo} className="section-heading__link">
            {browseLabel}
            <ChevronRight size={17} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="product-grid">
        {items.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  )
}

export default RelatedProducts
