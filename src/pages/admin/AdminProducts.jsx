import { useMemo, useState } from 'react'
import {
  ImageOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import LoadingPanel from '../../components/common/LoadingPanel'
import ErrorPanel from '../../components/common/ErrorPanel'
import { api } from '../../api/endpoints'
import { useApiResource } from '../../hooks/useApiResource'
import { formatPrice } from '../../utils/catalog'

const BUILDER_CATEGORIES = [
  { id: '', label: 'Not a Forge Lab part' },
  { id: 'cpu', label: 'Processor' },
  { id: 'motherboard', label: 'Motherboard' },
  { id: 'gpu', label: 'Graphics card' },
  { id: 'ram', label: 'Memory' },
  { id: 'storage', label: 'Storage' },
  { id: 'psu', label: 'Power supply' },
  { id: 'case', label: 'Case' },
  { id: 'cooler', label: 'CPU cooler' },
]

function toForm(product) {
  return {
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    brandId: product?.brandId ?? '',
    categoryId: product?.categoryId ?? '',
    price: product?.price ?? '',
    oldPrice: product?.oldPrice ?? '',
    stock: product?.stock ?? 0,
    rating: product?.rating ?? '',
    reviews: product?.reviews ?? 0,
    badge: product?.badge ?? '',
    featured: product?.featured ?? false,
    available: product?.available ?? true,
    shortDescription: product?.shortDescription ?? '',
    description: product?.description ?? '',
    builderCategory: product?.builderCategory ?? '',
    specs: Object.entries(product?.specs ?? {}).map(([key, value]) => ({
      key,
      value: String(value),
    })),
    compat: JSON.stringify(product?.compat ?? {}, null, 2),
  }
}

function AdminProducts() {
  const { data, loading, error, reload } = useApiResource(
    () =>
      Promise.all([
        api.adminProducts(),
        api.adminCategories(),
        api.adminBrands(),
      ]),
    [],
  )
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState(null)

  const [products, categories, brands] = data ?? [[], [], []]

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return products
    return products.filter((product) =>
      [product.name, product.slug, product.brandName, product.categoryName]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [products, search])

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? Existing orders keep their snapshot.`)) {
      return
    }
    try {
      await api.deleteProduct(product.slug)
      setNotice(`Deleted ${product.name}.`)
      reload()
    } catch (deleteError) {
      setNotice(deleteError.message)
    }
  }

  if (loading) {
    return <LoadingPanel title="Loading products" message="Reading the catalogue…" />
  }

  if (error) {
    return <ErrorPanel title="Products could not load" error={error} onRetry={reload} />
  }

  return (
    <div className="admin-products">
      <header className="admin-page__header">
        <div>
          <p className="admin-page__eyebrow">Catalogue</p>
          <h1>Products</h1>
          <p className="admin-page__lead">
            Create and edit every store product. Any product with a Forge Lab
            category appears in the builder immediately.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setEditing('new')}
        >
          <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
          New product
        </button>
      </header>

      {notice && (
        <p className="admin-notice" role="status">
          {notice}
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
            <X size={15} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </p>
      )}

      {editing && (
        <ProductForm
          initial={editing === 'new' ? null : editing}
          categories={categories}
          brands={brands}
          onCancel={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null)
            setNotice(message)
            reload()
          }}
        />
      )}

      <div className="admin-panel card">
        <div className="admin-panel__head">
          <h2>{products.length} products</h2>
          <div className="search-field search-field--compact">
            <Search size={17} strokeWidth={2.2} aria-hidden="true" />
            <label htmlFor="admin-product-search" className="sr-only">
              Search products
            </label>
            <input
              id="admin-product-search"
              type="search"
              value={search}
              placeholder="Search products…"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="admin-empty">No products match that search.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--products">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand / category</th>
                  <th className="admin-table__num">Price</th>
                  <th className="admin-table__num">Stock</th>
                  <th>Flags</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <span className="admin-product-cell__thumb">
                          {product.image ? (
                            <img src={product.image} alt="" />
                          ) : (
                            <ImageOff size={18} strokeWidth={1.9} aria-hidden="true" />
                          )}
                        </span>
                        <span>
                          <strong>{product.name}</strong>
                          <code>{product.slug}</code>
                        </span>
                      </div>
                    </td>
                    <td>
                      {product.brandName}
                      <br />
                      <span className="admin-muted">{product.categoryName}</span>
                    </td>
                    <td className="admin-table__num">
                      {formatPrice(product.price)}
                      {product.oldPrice && (
                        <span className="admin-muted admin-strike">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </td>
                    <td className="admin-table__num">
                      <span className={product.stock <= 5 ? 'admin-low-stock' : ''}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <div className="admin-flags">
                        {product.featured && <span className="admin-flag">Featured</span>}
                        {!product.available && (
                          <span className="admin-flag admin-flag--danger">Unavailable</span>
                        )}
                        {product.builderCategory && (
                          <span className="admin-flag admin-flag--builder">
                            {product.builderCategory}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => setEditing(product)}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={16} strokeWidth={2.2} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button--danger"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={16} strokeWidth={2.2} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function ProductForm({ initial, categories, brands, onCancel, onSaved }) {
  const [form, setForm] = useState(() => toForm(initial))
  const [imageFile, setImageFile] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const update = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }))

  const updateSpec = (index, field, value) =>
    setForm((current) => ({
      ...current,
      specs: current.specs.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    }))

  const addSpec = () =>
    setForm((current) => ({
      ...current,
      specs: [...current.specs, { key: '', value: '' }],
    }))

  const removeSpec = (index) =>
    setForm((current) => ({
      ...current,
      specs: current.specs.filter((_, rowIndex) => rowIndex !== index),
    }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)

    let compat
    try {
      compat = form.compat.trim() ? JSON.parse(form.compat) : {}
    } catch {
      setError('Compatibility metadata must be valid JSON.')
      return
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      brandId: Number(form.brandId),
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      oldPrice: form.oldPrice === '' ? null : Number(form.oldPrice),
      stock: Number(form.stock),
      rating: form.rating === '' ? null : Number(form.rating),
      reviews: Number(form.reviews) || 0,
      badge: form.badge.trim() || null,
      featured: Boolean(form.featured),
      available: Boolean(form.available),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      builderCategory: form.builderCategory || null,
      specs: Object.fromEntries(
        form.specs
          .filter((row) => row.key.trim())
          .map((row) => [row.key.trim(), row.value]),
      ),
      compat,
    }

    setSaving(true)
    try {
      const saved = initial
        ? await api.updateProduct(initial.slug, payload)
        : await api.createProduct(payload)

      if (imageFile) {
        await api.uploadProductImage(saved.slug, imageFile)
      }

      onSaved(initial ? `Updated ${saved.name}.` : `Created ${saved.name}.`)
    } catch (saveError) {
      setError(saveError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card admin-form">
      <div className="admin-form__head">
        <h2>{initial ? `Edit ${initial.name}` : 'New product'}</h2>
        <button type="button" className="icon-button" onClick={onCancel} aria-label="Close form">
          <X size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>

      {error && (
        <p className="form-error form-error--banner" role="alert">
          {error.message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="product-name">Name</label>
            <input
              id="product-name"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-slug">Slug (public id)</label>
            <input
              id="product-slug"
              value={form.slug}
              onChange={(event) => update('slug', event.target.value)}
              placeholder="auto-generated from the name"
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-brand">Brand</label>
            <select
              id="product-brand"
              value={form.brandId}
              onChange={(event) => update('brandId', event.target.value)}
              required
            >
              <option value="">Choose a brand</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="product-category">Category</label>
            <select
              id="product-category"
              value={form.categoryId}
              onChange={(event) => update('categoryId', event.target.value)}
              required
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.groupName} · {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="product-price">Price (MAD)</label>
            <input
              id="product-price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => update('price', event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-old-price">Old price (optional)</label>
            <input
              id="product-old-price"
              type="number"
              min="0"
              step="0.01"
              value={form.oldPrice}
              onChange={(event) => update('oldPrice', event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-stock">Stock</label>
            <input
              id="product-stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(event) => update('stock', event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-builder">Forge Lab category</label>
            <select
              id="product-builder"
              value={form.builderCategory}
              onChange={(event) => update('builderCategory', event.target.value)}
            >
              {BUILDER_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="product-rating">Rating (0–5)</label>
            <input
              id="product-rating"
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={form.rating}
              onChange={(event) => update('rating', event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-reviews">Review count</label>
            <input
              id="product-reviews"
              type="number"
              min="0"
              step="1"
              value={form.reviews}
              onChange={(event) => update('reviews', event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-badge">Badge (optional)</label>
            <input
              id="product-badge"
              value={form.badge}
              onChange={(event) => update('badge', event.target.value)}
              placeholder="Best seller"
            />
          </div>

          <div className="form-field">
            <label htmlFor="product-image">Product image</label>
            <label className="admin-file">
              <Upload size={16} strokeWidth={2.2} aria-hidden="true" />
              {imageFile ? imageFile.name : 'Choose JPEG, PNG or WebP (max 2 MB)'}
              <input
                id="product-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="product-short">Short description</label>
            <input
              id="product-short"
              value={form.shortDescription}
              onChange={(event) => update('shortDescription', event.target.value)}
              required
            />
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="product-description">Full description</label>
            <textarea
              id="product-description"
              rows={4}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
            />
          </div>

          <div className="form-field form-field--full">
            <span className="field-label">Flags</span>
            <div className="admin-checkboxes">
              <label>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => update('featured', event.target.checked)}
                />
                Featured on the home page
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(event) => update('available', event.target.checked)}
                />
                Available for purchase
              </label>
            </div>
          </div>

          <div className="form-field form-field--full">
            <div className="admin-form__subhead">
              <span className="field-label">Specifications</span>
              <button type="button" className="link-button" onClick={addSpec}>
                <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                Add row
              </button>
            </div>
            {form.specs.length === 0 && (
              <p className="form-hint">No specs yet. Add rows such as “Socket · AM5”.</p>
            )}
            <div className="spec-editor">
              {form.specs.map((row, index) => (
                <div className="spec-editor__row" key={index}>
                  <input
                    value={row.key}
                    placeholder="Label"
                    aria-label={`Spec ${index + 1} label`}
                    onChange={(event) => updateSpec(index, 'key', event.target.value)}
                  />
                  <input
                    value={row.value}
                    placeholder="Value"
                    aria-label={`Spec ${index + 1} value`}
                    onChange={(event) => updateSpec(index, 'value', event.target.value)}
                  />
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    onClick={() => removeSpec(index)}
                    aria-label={`Remove spec ${index + 1}`}
                  >
                    <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="product-compat">Compatibility metadata (JSON)</label>
            <textarea
              id="product-compat"
              className="mono-input"
              rows={6}
              value={form.compat}
              onChange={(event) => update('compat', event.target.value)}
              spellCheck={false}
            />
            <p className="form-hint">
              Used by Forge Lab for socket, RAM type, clearance, wattage and
              cooler checks. Example: {'{"socket": "AM5", "tdp": 120}'}.
            </p>
          </div>
        </div>

        <div className="checkout-form__actions">
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default AdminProducts
