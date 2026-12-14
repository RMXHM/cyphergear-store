import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Filter,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import ProductCard from '../components/products/ProductCard'
import LoadingPanel from '../components/common/LoadingPanel'
import ErrorPanel from '../components/common/ErrorPanel'
import { api } from '../api/endpoints'
import { useApiResource } from '../hooks/useApiResource'
import {
  filterProducts,
  formatPrice,
  getBrands,
  getPriceCeiling,
  sortOptions,
  sortProducts,
} from '../utils/catalog'

const validSortIds = new Set(sortOptions.map((option) => option.id))

function readList(value) {
  return value ? value.split(',').filter(Boolean) : []
}

function readNumber(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

function Explore() {
  const { data, loading, error, reload } = useApiResource(
    () => Promise.all([api.products(), api.catalog()]),
    [],
  )
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  if (loading) {
    return (
      <section className="explore" aria-labelledby="explore-title">
        <ExploreHeader />
        <LoadingPanel title="Loading the catalogue" message="Fetching products, categories and brands…" />
      </section>
    )
  }

  if (error || !data) {
    return (
      <section className="explore" aria-labelledby="explore-title">
        <ExploreHeader />
        <ErrorPanel
          title="The catalogue could not load"
          error={error}
          onRetry={reload}
        />
      </section>
    )
  }

  const [products, catalog] = data
  const groupCounts = catalog.groups
  const brandOptions = getBrands(products)
  const priceCeiling = Math.max(500, getPriceCeiling(products))
  const validGroupIds = new Set(groupCounts.map((group) => group.id))
  const brandCounts = products.reduce((counts, product) => {
    counts[product.brand] = (counts[product.brand] ?? 0) + 1
    return counts
  }, {})

  const query = searchParams.get('q') ?? ''
  const groups = readList(searchParams.get('groups')).filter((id) =>
    validGroupIds.has(id),
  )
  const brands = readList(searchParams.get('brands')).filter((brand) =>
    brandOptions.includes(brand),
  )
  const maxPrice = readNumber(searchParams.get('maxPrice'))
  const inStock = searchParams.get('stock') === 'in'
  const requestedSort = searchParams.get('sort') ?? 'featured'
  const sort = validSortIds.has(requestedSort) ? requestedSort : 'featured'

  const filteredProducts = sortProducts(
    filterProducts(products, { query, groups, brands, maxPrice, inStock }),
    sort,
  )

  const activeFilterCount =
    groups.length +
    brands.length +
    (maxPrice ? 1 : 0) +
    (inStock ? 1 : 0) +
    (query.trim() ? 1 : 0)

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)

    if (value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
      next.delete(key)
    } else {
      next.set(key, Array.isArray(value) ? value.join(',') : String(value))
    }

    setSearchParams(next, { replace: true })
  }

  const toggleGroup = (id) => {
    const next = groups.includes(id)
      ? groups.filter((groupId) => groupId !== id)
      : [...groups, id]
    updateParam('groups', next)
  }

  const toggleBrand = (brand) => {
    const next = brands.includes(brand)
      ? brands.filter((item) => item !== brand)
      : [...brands, brand]
    updateParam('brands', next)
  }

  const resetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const groupName = (id) =>
    groupCounts.find((group) => group.id === id)?.name ?? id

  const activeChips = []

  if (query.trim()) {
    activeChips.push({
      key: 'query',
      label: `Search: “${query.trim()}”`,
      onRemove: () => updateParam('q', null),
    })
  }

  groups.forEach((id) => {
    activeChips.push({
      key: `group-${id}`,
      label: groupName(id),
      onRemove: () => toggleGroup(id),
    })
  })

  brands.forEach((brand) => {
    activeChips.push({
      key: `brand-${brand}`,
      label: brand,
      onRemove: () => toggleBrand(brand),
    })
  })

  if (maxPrice) {
    activeChips.push({
      key: 'maxPrice',
      label: `Up to ${formatPrice(maxPrice)}`,
      onRemove: () => updateParam('maxPrice', null),
    })
  }

  if (inStock) {
    activeChips.push({
      key: 'stock',
      label: 'In stock only',
      onRemove: () => updateParam('stock', null),
    })
  }

  return (
    <section className="explore" aria-labelledby="explore-title">
      <ExploreHeader productCount={products.length} />

      <div className="explore__toolbar card">
        <div className="search-field">
          <Search size={20} strokeWidth={2.2} aria-hidden="true" />
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <input
            id="product-search"
            type="search"
            value={query}
            placeholder="Search by name, brand or spec…"
            autoComplete="off"
            onChange={(event) => updateParam('q', event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="search-field__clear"
              onClick={() => updateParam('q', null)}
              aria-label="Clear search"
            >
              <X size={17} strokeWidth={2.4} aria-hidden="true" />
            </button>
          )}
        </div>

        <label className="toolbar-field" htmlFor="sort-products">
          <span>Sort by</span>
          <select
            id="sort-products"
            value={sort}
            onChange={(event) =>
              updateParam(
                'sort',
                event.target.value === 'featured' ? null : event.target.value,
              )
            }
          >
            {sortOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="catalogue-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal size={18} strokeWidth={2.2} aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="filters-toggle__count">{activeFilterCount}</span>
          )}
        </button>
      </div>

      <div className="explore__layout">
        <aside
          id="catalogue-filters"
          className={`filters card${filtersOpen ? ' is-open' : ''}`}
          aria-label="Product filters"
        >
          <div className="filters__header">
            <h2>
              <Filter size={17} strokeWidth={2.4} aria-hidden="true" />
              Filters
            </h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                className="link-button"
                onClick={resetFilters}
              >
                Reset
              </button>
            )}
          </div>

          <fieldset className="filter-group">
            <legend>Category</legend>
            {groupCounts.map((group) => (
              <label key={group.id} className="filter-option">
                <input
                  type="checkbox"
                  checked={groups.includes(group.id)}
                  onChange={() => toggleGroup(group.id)}
                />
                <span>{group.name}</span>
                <span className="filter-option__count">{group.count}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="filter-group">
            <legend>Brand</legend>
            {brandOptions.map((brand) => (
              <label key={brand} className="filter-option">
                <input
                  type="checkbox"
                  checked={brands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                />
                <span>{brand}</span>
                <span className="filter-option__count">
                  {brandCounts[brand] ?? 0}
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="filter-group">
            <legend>Max price</legend>
            <div className="price-filter">
              <output className="price-filter__value" htmlFor="max-price">
                {maxPrice ? `Up to ${formatPrice(maxPrice)}` : 'Any price'}
              </output>
              <input
                id="max-price"
                type="range"
                min={500}
                max={priceCeiling}
                step={100}
                value={maxPrice ?? priceCeiling}
                aria-label="Maximum price"
                onChange={(event) => {
                  const value = Number(event.target.value)
                  updateParam(
                    'maxPrice',
                    value >= priceCeiling ? null : String(value),
                  )
                }}
                aria-valuetext={
                  maxPrice ? `Up to ${formatPrice(maxPrice)}` : 'Any price'
                }
              />
              <div className="price-filter__scale">
                <span>{formatPrice(500)}</span>
                <span>{formatPrice(priceCeiling)}</span>
              </div>
            </div>
          </fieldset>

          <fieldset className="filter-group">
            <legend>Availability</legend>
            <label className="filter-option">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(event) =>
                  updateParam('stock', event.target.checked ? 'in' : null)
                }
              />
              <span>In stock only</span>
            </label>
          </fieldset>

          <div className="filters__help">
            <p className="mono-label">Need a hand?</p>
            <p>
              Not sure two parts fit together? Forge Lab checks compatibility
              before you buy.
            </p>
            <Link to="/forge-lab">Open Forge Lab</Link>
          </div>
        </aside>

        <div className="explore__results">
          <div className="results-meta">
            <p aria-live="polite">
              Showing <strong>{filteredProducts.length}</strong> of{' '}
              {products.length} products
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                className="link-button"
                onClick={resetFilters}
              >
                Clear all filters
              </button>
            )}
          </div>

          {activeChips.length > 0 && (
            <div className="active-filters" aria-label="Active filters">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="chip"
                  onClick={chip.onRemove}
                  aria-label={`Remove filter: ${chip.label}`}
                >
                  {chip.label}
                  <X size={14} strokeWidth={2.6} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state card">
              <span className="empty-state__icon" aria-hidden="true">
                <PackageSearch size={30} strokeWidth={1.9} />
              </span>
              <h2>No products match those filters</h2>
              <p>
                Try a different search term, widen the price range or clear the
                filters to see all {products.length} products in the catalogue.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={resetFilters}
              >
                <RotateCcw size={18} strokeWidth={2.4} aria-hidden="true" />
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function ExploreHeader({ productCount }) {
  return (
    <header className="explore__header">
      <p className="page__eyebrow">Catalogue</p>
      <h1 className="page__title" id="explore-title">
        Explore the store
      </h1>
      <p className="page__lead">
        PC components, peripherals, monitors and creator gear — all in one
        place, with MAD pricing and live stock from the local catalogue
        {typeof productCount === 'number' ? ` (${productCount} products)` : ''}.
      </p>
    </header>
  )
}

export default Explore
