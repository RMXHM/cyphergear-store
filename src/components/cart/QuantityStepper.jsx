import { Minus, Plus } from 'lucide-react'

function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = 'Quantity',
  disabled = false,
}) {
  const clamp = (next) => Math.min(max, Math.max(min, next))

  return (
    <div className="qty" role="group" aria-label={label}>
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={16} strokeWidth={2.6} aria-hidden="true" />
      </button>
      <input
        className="qty__input"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => {
          const next = Number.parseInt(event.target.value, 10)
          onChange(Number.isNaN(next) ? min : clamp(next))
        }}
      />
      <button
        type="button"
        className="qty__button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
      </button>
    </div>
  )
}

export default QuantityStepper
