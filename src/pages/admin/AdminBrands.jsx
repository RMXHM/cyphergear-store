import { useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import LoadingPanel from '../../components/common/LoadingPanel'
import ErrorPanel from '../../components/common/ErrorPanel'
import { api } from '../../api/endpoints'
import { useApiResource } from '../../hooks/useApiResource'

function AdminBrands() {
  const { data, loading, error, reload } = useApiResource(
    () => api.adminBrands(),
    [],
  )
  const brands = data ?? []
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [notice, setNotice] = useState(null)

  const openNew = () => {
    setEditing('new')
    setName('')
  }

  const openEdit = (brand) => {
    setEditing(brand)
    setName(brand.name)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice(null)
    try {
      if (editing === 'new') {
        await api.createBrand({ name: name.trim() })
      } else {
        await api.updateBrand(editing.id, { name: name.trim() })
      }
      setEditing(null)
      setNotice('Brand saved.')
      reload()
    } catch (saveError) {
      setNotice(saveError.message)
    }
  }

  const handleDelete = async (brand) => {
    if (!window.confirm(`Delete the “${brand.name}” brand?`)) return
    try {
      await api.deleteBrand(brand.id)
      setNotice(`Deleted ${brand.name}.`)
      reload()
    } catch (deleteError) {
      setNotice(deleteError.message)
    }
  }

  if (loading) {
    return <LoadingPanel title="Loading brands" message="Reading brand records…" />
  }

  if (error) {
    return <ErrorPanel title="Brands could not load" error={error} onRetry={reload} />
  }

  return (
    <div className="admin-brands">
      <header className="admin-page__header">
        <div>
          <p className="admin-page__eyebrow">Catalogue</p>
          <h1>Brands</h1>
          <p className="admin-page__lead">
            Brands power the Explore filter and product labels. A brand must be
            unused before deletion.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openNew}>
          <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
          New brand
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
        <section className="card admin-form">
          <div className="admin-form__head">
            <h2>{editing === 'new' ? 'New brand' : `Edit ${editing.name}`}</h2>
            <button
              type="button"
              className="icon-button"
              onClick={() => setEditing(null)}
              aria-label="Close form"
            >
              <X size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="admin-form__inline">
            <div className="form-field">
              <label htmlFor="brand-name">Brand name</label>
              <input
                id="brand-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
            <div className="admin-form__inline-actions">
              <button type="button" className="btn btn--secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="admin-panel card">
        <div className="admin-panel__head">
          <h2>{brands.length} brands</h2>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th className="admin-table__num">Products</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {brands.map((brand) => (
                <tr key={brand.id}>
                  <td>
                    <strong>{brand.name}</strong>
                  </td>
                  <td>
                    <code>{brand.slug}</code>
                  </td>
                  <td className="admin-table__num">{brand.productCount}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => openEdit(brand)}
                        aria-label={`Edit ${brand.name}`}
                      >
                        <Pencil size={16} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-button icon-button--danger"
                        onClick={() => handleDelete(brand)}
                        aria-label={`Delete ${brand.name}`}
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
      </div>
    </div>
  )
}

export default AdminBrands
