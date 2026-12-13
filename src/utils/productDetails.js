/**
 * Purchase rules for the Product Details page.
 * Pure functions (no React, no cart state) so they are easy to test.
 * The cart itself belongs to the app: the page only calls the
 * `onAddToCart(product, quantity)` callback it receives.
 */

function toNumber(value) {
  if (value === null || value === undefined || value === '') return Number.NaN
  return Number(value)
}

/** A product can be displayed when it has an id and a name. */
export function isDisplayableProduct(product) {
  if (!product || typeof product !== 'object') return false
  const hasId =
    (typeof product.id === 'string' && product.id.trim() !== '') ||
    (typeof product.id === 'number' && Number.isFinite(product.id))
  const hasName = typeof product.name === 'string' && product.name.trim() !== ''
  return hasId && hasName
}

/**
 * Discount between `oldPrice` and `price`.
 * Returns `{ amount, percent }`, or null when there is no real discount.
 */
export function getDiscount(price, oldPrice) {
  const current = toNumber(price)
  const previous = toNumber(oldPrice)
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null
  if (current < 0 || previous <= current) return null

  const amount = previous - current
  return { amount, percent: Math.round((amount / previous) * 100) }
}

/**
 * Whether the product can be bought, and how many units at most.
 * `available` counts as true when missing; the API always sends it.
 */
export function getPurchaseState(product) {
  const price = toNumber(product?.price)
  const stock = toNumber(product?.stock)
  const hasPrice = Number.isFinite(price) && price >= 0
  const hasStock = Number.isFinite(stock)
  const stockLeft = hasStock ? Math.max(0, Math.floor(stock)) : 0

  let reason = null
  if (!isDisplayableProduct(product)) reason = 'invalid-product'
  else if (product.available === false) reason = 'unavailable'
  else if (!hasPrice) reason = 'price-unknown'
  else if (!hasStock) reason = 'stock-unknown'
  else if (stockLeft <= 0) reason = 'out-of-stock'

  return {
    canAdd: reason === null,
    reason,
    price: hasPrice ? price : null,
    stock: hasStock ? stockLeft : null,
    maxQuantity: Math.max(1, stockLeft),
  }
}

/** Button label used when the product cannot be added. */
export const purchaseBlockedLabels = {
  'invalid-product': 'Unavailable',
  unavailable: 'Unavailable',
  'price-unknown': 'Price unavailable',
  'stock-unknown': 'Stock unavailable',
  'out-of-stock': 'Out of stock',
}

const blockedMessages = {
  'out-of-stock': 'This product is out of stock.',
  'price-unknown': 'This product cannot be ordered until its price is confirmed.',
  'stock-unknown': 'Stock could not be confirmed. Please try again later.',
}

/**
 * Validates a quantity: a whole number between 1 and `max`.
 * Returns `{ valid, quantity, message }`.
 */
export function validateQuantity(value, max = Number.POSITIVE_INFINITY) {
  const quantity =
    typeof value === 'number' ? value : toNumber(String(value ?? '').trim())

  if (!Number.isFinite(quantity) || !Number.isInteger(quantity)) {
    return { valid: false, quantity: null, message: 'Enter a whole number of 1 or more.' }
  }
  if (quantity < 1) {
    return { valid: false, quantity: null, message: 'Quantity must be at least 1.' }
  }
  if (quantity > max) {
    return {
      valid: false,
      quantity: null,
      message: `Only ${max} ${max === 1 ? 'unit is' : 'units are'} available.`,
    }
  }
  return { valid: true, quantity, message: null }
}

/**
 * Checks the product and quantity, then calls `onAddToCart(product, quantity)`.
 * Never throws. Resolves to one of:
 *   { status: 'added', quantity }
 *   { status: 'not-connected', quantity }   no callback was provided
 *   { status: 'error', message }
 * Works with callbacks that return nothing or a promise.
 */
export async function submitAddToCart({ product, quantity, onAddToCart }) {
  const purchase = getPurchaseState(product)
  if (!purchase.canAdd) {
    return {
      status: 'error',
      message:
        blockedMessages[purchase.reason] ??
        'This product cannot be added to the cart right now.',
    }
  }

  const check = validateQuantity(quantity, purchase.maxQuantity)
  if (!check.valid) {
    return { status: 'error', message: check.message }
  }

  if (typeof onAddToCart !== 'function') {
    return { status: 'not-connected', quantity: check.quantity }
  }

  try {
    await onAddToCart(product, check.quantity)
    return { status: 'added', quantity: check.quantity }
  } catch {
    return {
      status: 'error',
      message: 'The item could not be added to the cart. Please try again.',
    }
  }
}
