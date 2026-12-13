/**
 * Specifications panel for a product.
 * `specs` is the product's label → value map, as returned by the API.
 * Products without specs show a short message instead of an empty table.
 */
function ProductSpecs({
  specs,
  title = 'Specifications',
  emptyMessage = 'Detailed specifications are not available for this product yet.',
}) {
  const entries = Object.entries(specs ?? {}).filter(
    ([label, value]) => label && value != null && String(value).trim() !== '',
  )

  return (
    <article className="card product-panel">
      <h2 className="product-panel__title">{title}</h2>

      {entries.length > 0 ? (
        <dl className="spec-list">
          {entries.map(([label, value]) => (
            <div className="spec-list__row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="product-panel__text product-specs__empty">{emptyMessage}</p>
      )}
    </article>
  )
}

export default ProductSpecs
