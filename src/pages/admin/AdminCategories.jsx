import { useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import LoadingPanel from '../../components/common/LoadingPanel'
import ErrorPanel from '../../components/common/ErrorPanel'
import { api } from '../../api/endpoints'
import { useApiResource } from '../../hooks/useApiResource'

function emptyForm(groups) {
  return {
    name: '',
    groupId: groups[0]?.id ?? '',
    sortOrder: 0,
  }
}

function AdminCategories() {
  const { data, loading, error, reload } = useApiResource(
    () => Promise.all([api.adminCategories(), api.adminCategoryGroups()]),
    [],
  )
  const [categories, groups] = data ?? [[], []]
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', groupId: '', sortOrder: 0 })
  const [notice, setNotice] = useState(null)

  const openNew = () => {
    setEditing('new')
    setForm(emptyForm(groups))
  }

  const openEdit = (category) => {
    setEditing(category)
    setForm({
      name: category.name,
      groupId: category.groupId,
      sortOrder: category.sortOrder,
    })
  }

  const close = () => setEditing(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice(null)
    try {
      const payload = {
        name: form.name.trim(),
        groupId: Number(form.groupId),
        sortOrder: Number(form.sortOrder) || 0,
      }
      if (editing === 'new') {
        await api.createCategory(payload)
      } else {
        await api.updateCategory(editing.id, payload)
      }
      setEditing(null)
      setNotice('Category saved.')
      reload()
    } catch (saveError) {
      setNotice(saveError.message)
    }
  }

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete the “${category.name}” category?`)) return
    try {
      await api.deleteCategory(category.id)
      setNotice(`Deleted ${category.name}.`)
      reload()
    } catch (deleteError) {
      setNotice(deleteError.message)
    }
  }

  if (loading) {
    return <LoadingPanel title="Loading categories" message="Reading category groups…" />
  }

  if (error) {
    return <ErrorPanel title="Categories could not load" error={error} onRetry={reload} />
  }

  return (
    <div className="admin-categories">
      <header className="admin-page__header">
        <div>
          <p className="admin-page__eyebrow">Catalogue</p>
          <h1>Categories</h1>
          <p className="admin-page__lead">
            Categories group products for Explore filters. A category must be
            empty before it can be deleted.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openNew}>
          <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
          New category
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
            <h2>{editing === 'new' ? 'New category' : `Edit ${editing.name}`}</h2>
            <button type="button" className="icon-button" onClick={close} aria-label="Close form">
              <X size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="admin-form__inline">
            <div className="form-field">
              <label htmlFor="category-name">Name</label>
              <input
                id="category-name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="category-group">Group</label>
              <select
                id="category-group"
                value={form.groupId}
                onChange={(event) => setForm((current) => ({ ...current, groupId: event.target.value }))}
                required
              >
                <option value="">Choose a group</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="category-sort">Sort order</label>
              <input
                id="category-sort"
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={(event) => setForm((current) => ({ ...current, sortOrder: event.target.value }))}
              />
            </div>
            <div className="admin-form__inline-actions">
              <button type="button" className="btn btn--secondary" onClick={close}>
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
          <h2>{categories.length} categories</h2>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Group</th>
                <th className="admin-table__num">Sort</th>
                <th className="admin-table__num">Products</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <strong>{category.name}</strong>
                    <br />
                    <code>{category.slug}</code>
                  </td>
                  <td>{category.groupName}</td>
                  <td className="admin-table__num">{category.sortOrder}</td>
                  <td className="admin-table__num">{category.productCount}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => openEdit(category)}
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil size={16} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-button icon-button--danger"
                        onClick={() => handleDelete(category)}
                        aria-label={`Delete ${category.name}`}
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

export default AdminCategories
