import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  CircleCheck,
  CircuitBoard,
  Cpu,
  Fan,
  Gpu,
  HardDrive,
  Info,
  MemoryStick,
  PcCase,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
  Wrench,
  Zap,
} from 'lucide-react'
import LoadingPanel from '../components/common/LoadingPanel'
import ErrorPanel from '../components/common/ErrorPanel'
import { api } from '../api/endpoints'
import { useApiResource } from '../hooks/useApiResource'
import { useCart } from '../hooks/useCart'
import { checkCompatibility } from '../utils/compatibility'
import { createBuildItem } from '../utils/build'
import { formatPrice } from '../utils/catalog'

const categoryIcons = {
  cpu: Cpu,
  motherboard: CircuitBoard,
  gpu: Gpu,
  ram: MemoryStick,
  storage: HardDrive,
  psu: Zap,
  case: PcCase,
  cooler: Fan,
}

const SORTS = [
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name-asc', label: 'Name: A to Z' },
]

function flattenPart(part) {
  // The compatibility engine reads flat keys (socket, tdp, …), while the API
  // returns them nested under `compat`.
  return { ...part, category: part.builderCategory, ...(part.compat ?? {}) }
}

function ForgeLab() {
  const { data, loading, error, reload } = useApiResource(() => api.forgeLab(), [])
  const { addItem } = useCart()
  const [selected, setSelected] = useState({})
  const [budget, setBudget] = useState(20000)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('price-asc')
  const [compatibleOnly, setCompatibleOnly] = useState(false)
  const [added, setAdded] = useState(false)
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const categories = data?.categories ?? []
  const allParts = useMemo(
    () => (data?.parts ?? []).map(flattenPart),
    [data],
  )

  const result = useMemo(() => checkCompatibility(selected), [selected])
  const total = useMemo(
    () => Object.values(selected).reduce((sum, part) => sum + Number(part.price), 0),
    [selected],
  )

  const selectedParts = categories
    .map((category) => ({
      ...category,
      part: selected[category.id] ?? null,
    }))
    .filter((entry) => entry.part)

  const missingLabels = categories
    .filter((category) => result.missing.includes(category.id))
    .map((category) => category.label)

  const selectedAvailable = selectedParts.every(
    ({ part }) => part.available !== false && part.stock > 0,
  )

  const canAdd =
    result.missing.length === 0 &&
    result.status !== 'error' &&
    Boolean(selected.cpu) &&
    selectedAvailable

  const budgetRemaining = budget - total
  const budgetPercent =
    budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0
  const overBudget = budget > 0 && total > budget

  const selectPart = (part) => {
    if (part.available === false || part.stock <= 0) return
    setSelected((current) => ({ ...current, [part.category]: part }))
    setAdded(false)
  }

  const removePart = (categoryId) => {
    setSelected((current) => {
      const next = { ...current }
      delete next[categoryId]
      return next
    })
    setAdded(false)
  }

  const resetBuild = () => {
    setSelected({})
    setAdded(false)
  }

  const handleAddBuild = () => {
    if (!canAdd) return

    const build = createBuildItem(selected, categories)
    if (!build) return

    addItem(build)
    setAdded(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setAdded(false), 6000)
  }

  if (loading) {
    return (
      <section className="container section forge-page">
        <LoadingPanel title="Loading Forge Lab" message="Fetching every builder part from the catalogue…" />
      </section>
    )
  }

  if (error || !data) {
    return (
      <section className="container section forge-page">
        <ErrorPanel title="Forge Lab could not load" error={error} onRetry={reload} />
      </section>
    )
  }

  const availableParts = allParts.filter(
    (part) => part.available !== false && part.stock > 0,
  ).length

  const matchesQuery = (part) => {
    const term = query.trim().toLowerCase()
    if (!term) return true
    return [part.name, part.brand, ...Object.values(part.specs ?? {})]
      .join(' ')
      .toLowerCase()
      .includes(term)
  }

  const optionsFor = (category) => {
    const chosen = selected[category.id]
    let options = allParts.filter(
      (part) => part.category === category.id && matchesQuery(part),
    )

    options.sort((a, b) => {
      if (sort === 'price-desc') return Number(b.price) - Number(a.price)
      if (sort === 'name-asc') return a.name.localeCompare(b.name)
      return Number(a.price) - Number(b.price)
    })

    if (compatibleOnly) {
      options = options.filter((part) => {
        if (chosen && chosen.id === part.id) return true
        const candidate = checkCompatibility({ ...selected, [category.id]: part })
        return !candidate.details.some((detail) => detail.severity === 'error')
      })
    }

    if (chosen && !options.some((part) => part.id === chosen.id)) {
      options = [chosen, ...options]
    }

    return options
  }

  return (
    <section className="container section forge-page">
      <header className="forge-header">
        <div>
          <p className="mono-label">Forge Lab</p>
          <h1 className="forge-header__title">Build your PC, part by part</h1>
          <p className="forge-header__lead">
            Pick each component and Forge Lab checks that everything fits
            together. Every message is written in plain language, so you always
            know what to change and why.
          </p>
        </div>
        <div className="forge-header__aside">
          <Wrench size={22} strokeWidth={2.1} aria-hidden="true" />
          <p>
            {selectedParts.length} of {categories.length} parts selected
          </p>
          <p className="forge-header__stock">
            {availableParts} of {allParts.length} parts available
          </p>
          <button
            type="button"
            className="forge-header__reset"
            onClick={resetBuild}
            disabled={selectedParts.length === 0}
          >
            <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
            Start over
          </button>
        </div>
      </header>

      <div className="forge-toolbar card">
        <div className="search-field">
          <Search size={19} strokeWidth={2.2} aria-hidden="true" />
          <label htmlFor="forge-search" className="sr-only">
            Search builder parts
          </label>
          <input
            id="forge-search"
            type="search"
            value={query}
            placeholder="Search parts by name, brand or spec…"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <label className="toolbar-field" htmlFor="forge-sort">
          <span>Sort parts</span>
          <select
            id="forge-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="forge-toggle">
          <input
            type="checkbox"
            checked={compatibleOnly}
            onChange={(event) => setCompatibleOnly(event.target.checked)}
          />
          <SlidersHorizontal size={16} strokeWidth={2.2} aria-hidden="true" />
          Compatible with current build
        </label>
      </div>

      <div className="forge-layout">
        <div className="forge-main">
          {categories.map((category, index) => {
            const Icon = categoryIcons[category.id] ?? Cpu
            const options = optionsFor(category)
            const chosen = selected[category.id]

            return (
              <section className="forge-step" key={category.id}>
                <div className="forge-step__head">
                  <span className="forge-step__number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="forge-step__icon" aria-hidden="true">
                    <Icon size={21} strokeWidth={2} />
                  </span>
                  <div className="forge-step__heading">
                    <h2>
                      {category.label}
                      {!category.required && (
                        <span className="forge-step__optional">Optional</span>
                      )}
                    </h2>
                    {chosen ? (
                      <p className="forge-step__chosen">
                        Selected: <strong>{chosen.name}</strong> ·{' '}
                        {formatPrice(chosen.price)}
                      </p>
                    ) : (
                      <p className="forge-step__chosen forge-step__chosen--empty">
                        {category.required
                          ? 'Required for a complete build'
                          : 'Add it now or leave it for later'}
                      </p>
                    )}
                  </div>
                  {chosen && (
                    <button
                      type="button"
                      className="forge-step__remove"
                      onClick={() => removePart(category.id)}
                    >
                      <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>

                {options.length === 0 ? (
                  <p className="forge-options__empty">
                    {query.trim()
                      ? 'No parts match this search in this category.'
                      : compatibleOnly
                        ? 'No compatible parts are available for this category with your current selection.'
                        : 'No parts are available in this category yet.'}
                  </p>
                ) : (
                  <div className="forge-options">
                    {options.map((part) => {
                      const isSelected = chosen?.id === part.id
                      const unavailable = part.available === false || part.stock <= 0
                      const candidate = isSelected
                        ? result
                        : checkCompatibility({ ...selected, [category.id]: part })
                      const hasConflict = candidate.details.some(
                        (detail) => detail.severity === 'error',
                      )

                      return (
                        <button
                          type="button"
                          key={part.id}
                          className={`forge-option${
                            isSelected ? ' is-selected' : ''
                          }${unavailable ? ' is-unavailable' : ''}${
                            !unavailable && hasConflict ? ' is-conflict' : ''
                          }`}
                          onClick={() => selectPart(part)}
                          aria-pressed={isSelected}
                          disabled={unavailable}
                        >
                          <span className="forge-option__top">
                            <span className="forge-option__brand">
                              {part.brand}
                            </span>
                            <span className="forge-option__flags">
                              {unavailable && (
                                <span className="forge-option__flag forge-option__flag--out">
                                  Unavailable
                                </span>
                              )}
                              {!unavailable && hasConflict && (
                                <span className="forge-option__flag forge-option__flag--warn">
                                  Incompatible
                                </span>
                              )}
                              {!unavailable && !hasConflict && part.stock <= 5 && (
                                <span className="forge-option__flag">
                                  {part.stock} left
                                </span>
                              )}
                              {isSelected && (
                                <span className="forge-option__check">
                                  <Check
                                    size={15}
                                    strokeWidth={3}
                                    aria-hidden="true"
                                  />
                                  Selected
                                </span>
                              )}
                            </span>
                          </span>
                          <span className="forge-option__name">{part.name}</span>
                          <span className="forge-option__specs">
                            {Object.entries(part.specs ?? {})
                              .slice(0, 2)
                              .map(([label, value]) => (
                                <span key={label}>
                                  {label}: <strong>{value}</strong>
                                </span>
                              ))}
                          </span>
                          <span className="forge-option__price">
                            {formatPrice(part.price)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>

        <aside className="forge-summary" aria-label="Build summary">
          <div className="card forge-summary__card">
            <div className="forge-summary__head">
              <h2>Your build</h2>
              <span className="forge-summary__count">
                {selectedParts.length} parts
              </span>
            </div>

            <CompatibilityPanel
              result={result}
              missingLabels={missingLabels}
            />

            {selectedParts.length > 0 ? (
              <ul className="build-lines">
                {selectedParts.map(({ id, label, part }) => (
                  <li className="build-line" key={id}>
                    <div className="build-line__text">
                      <span className="build-line__label">{label}</span>
                      <span className="build-line__name">{part.name}</span>
                    </div>
                    <span className="build-line__price">
                      {formatPrice(part.price)}
                    </span>
                    <button
                      type="button"
                      className="build-line__remove"
                      onClick={() => removePart(id)}
                      aria-label={`Remove ${part.name}`}
                    >
                      <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="forge-summary__empty">
                Nothing selected yet. Choose a processor above to start your
                build.
              </p>
            )}

            <div className="forge-summary__total">
              <span>Build total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <div className={`budget${overBudget ? ' budget--over' : ''}`}>
              <div className="budget__head">
                <label htmlFor="build-budget">Budget (MAD)</label>
                <input
                  id="build-budget"
                  type="number"
                  min="0"
                  step="500"
                  inputMode="numeric"
                  value={budget}
                  onChange={(event) => {
                    const next = Number.parseInt(event.target.value, 10)
                    setBudget(Number.isNaN(next) ? 0 : Math.max(0, next))
                  }}
                />
              </div>
              <div
                className="budget__bar"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax={Math.max(budget, 1)}
                aria-valuenow={Math.min(total, Math.max(budget, 1))}
                aria-label="Budget used"
              >
                <span
                  className="budget__fill"
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
              <p className="budget__note">
                {budget === 0
                  ? 'Enter a budget to track your spending.'
                  : overBudget
                    ? `${formatPrice(total - budget)} over budget`
                    : `${formatPrice(budgetRemaining)} left of ${formatPrice(budget)}`}
              </p>
            </div>

            {selectedParts.length > 0 ? (
              <dl className="power-readout">
                <div>
                  <dt>Estimated draw</dt>
                  <dd>{result.estimatedWattage} W</dd>
                </div>
                <div>
                  <dt>Recommended PSU</dt>
                  <dd>{result.recommendedPsuWatts} W</dd>
                </div>
              </dl>
            ) : (
              <p className="forge-summary__power-note">
                Power estimates appear as you pick parts.
              </p>
            )}

            <button
              type="button"
              className={`btn btn--primary forge-summary__add${added ? ' is-added' : ''}`}
              onClick={handleAddBuild}
              disabled={!canAdd}
            >
              {added ? (
                <Check size={19} strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <ShoppingCart size={19} strokeWidth={2.4} aria-hidden="true" />
              )}
              {added ? 'Build added to cart' : 'Add build to cart'}
            </button>

            <p className="forge-summary__hint" aria-live="polite">
              {added ? (
                <span>
                  Your build is in the cart. <Link to="/checkout">Review it</Link>
                  .
                </span>
              ) : canAdd ? (
                'All required parts are selected and compatible.'
              ) : !selectedAvailable ? (
                'One of your selected parts is unavailable. Remove it or pick another part.'
              ) : result.status === 'error' ? (
                'Fix the compatibility issues above to add this build.'
              ) : (
                `Select the missing parts: ${missingLabels.join(', ')}.`
              )}
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}

function CompatibilityPanel({ result, missingLabels }) {
  if (result.status === 'ok') {
    return (
      <div className="compat compat--ok">
        <p className="compat__title">
          <CircleCheck size={19} strokeWidth={2.2} aria-hidden="true" />
          Everything fits
        </p>
        <p className="compat__text">
          All selected parts are compatible. You can add this build to your
          cart.
        </p>
      </div>
    )
  }

  if (result.status === 'warning') {
    return (
      <div className="compat compat--warning">
        <p className="compat__title">
          <TriangleAlert size={19} strokeWidth={2.2} aria-hidden="true" />
          Works, with one note
        </p>
        <ul className="compat__list">
          {result.details
            .filter((detail) => detail.severity === 'warning')
            .map((detail) => (
              <li key={detail.code}>
                <strong>{detail.title}</strong>
                <span>{detail.advice}</span>
              </li>
            ))}
        </ul>
      </div>
    )
  }

  if (result.status === 'error') {
    return (
      <div className="compat compat--error">
        <p className="compat__title">
          <TriangleAlert size={19} strokeWidth={2.2} aria-hidden="true" />
          This build needs a change
        </p>
        <ul className="compat__list">
          {result.details
            .filter((detail) => detail.severity === 'error')
            .map((detail) => (
              <li key={detail.code}>
                <strong>{detail.title}</strong>
                <span>{detail.advice}</span>
                <code>{detail.message}</code>
              </li>
            ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="compat compat--incomplete">
      <p className="compat__title">
        <Info size={19} strokeWidth={2.2} aria-hidden="true" />
        Keep going
      </p>
      <p className="compat__text">
        {missingLabels.length > 0
          ? `Still needed: ${missingLabels.join(', ')}.`
          : 'Select your parts to run a compatibility check.'}
      </p>
    </div>
  )
}

export default ForgeLab
