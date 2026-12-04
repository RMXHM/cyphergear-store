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
  ShoppingCart,
  Trash2,
  TriangleAlert,
  Wrench,
  Zap,
} from 'lucide-react'
import { useCart } from '../hooks/useCart'
import {
  getComponentsByCategory,
  partCategories,
} from '../data/components'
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

const REQUIRED = new Set(['cpu', 'motherboard', 'ram', 'psu', 'case'])

function ForgeLab() {
  const { addItem } = useCart()
  const [selected, setSelected] = useState({})
  const [budget, setBudget] = useState(20000)
  const [added, setAdded] = useState(false)
  const resetTimer = useRef(null)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const result = useMemo(() => checkCompatibility(selected), [selected])
  const total = useMemo(
    () =>
      Object.values(selected).reduce((sum, part) => sum + part.price, 0),
    [selected],
  )

  const selectedParts = partCategories
    .map((category) => ({
      ...category,
      part: selected[category.id] ?? null,
    }))
    .filter((entry) => entry.part)

  const missingLabels = partCategories
    .filter((category) => result.missing.includes(category.id))
    .map((category) => category.label)

  const canAdd =
    result.missing.length === 0 && result.status !== 'error' && selected.cpu

  const budgetRemaining = budget - total
  const budgetPercent =
    budget > 0 ? Math.min(100, Math.round((total / budget) * 100)) : 0
  const overBudget = budget > 0 && total > budget

  const selectPart = (part) => {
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

    const build = createBuildItem(selected, partCategories)
    if (!build) return

    addItem(build)
    setAdded(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setAdded(false), 6000)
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
            {selectedParts.length} of {partCategories.length} parts selected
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

      <div className="forge-layout">
        <div className="forge-main">
          {partCategories.map((category, index) => {
            const Icon = categoryIcons[category.id] ?? Cpu
            const options = getComponentsByCategory(category.id)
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
                      {!REQUIRED.has(category.id) && (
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
                        {REQUIRED.has(category.id)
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

                <div className="forge-options">
                  {options.map((part) => {
                    const isSelected = chosen?.id === part.id

                    return (
                      <button
                        type="button"
                        key={part.id}
                        className={`forge-option${isSelected ? ' is-selected' : ''}`}
                        onClick={() => selectPart(part)}
                        aria-pressed={isSelected}
                      >
                        <span className="forge-option__top">
                          <span className="forge-option__brand">
                            {part.brand}
                          </span>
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
                        <span className="forge-option__name">{part.name}</span>
                        <span className="forge-option__specs">
                          {Object.entries(part.specs)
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
