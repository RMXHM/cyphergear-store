export const FREE_DELIVERY_THRESHOLD = 1500
export const DELIVERY_FEE = 49

export const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Fès',
  'Tanger',
  'Agadir',
  'Meknès',
  'Oujda',
  'Kénitra',
  'Tétouan',
  'Salé',
  'El Jadida',
  'Safi',
  'Nador',
]

export function normalizePhone(value) {
  return value.replace(/[\s.-]/g, '')
}

/**
 * Frontend-only validation for Moroccan delivery details.
 * Returns a map of field name to a human-readable message.
 */
export function validateCustomer(customer) {
  const errors = {}

  if (customer.name.trim().length < 3) {
    errors.name = 'Enter your full name (at least 3 characters).'
  }

  const phone = normalizePhone(customer.phone)
  if (!/^(?:\+212|0)[5-7]\d{8}$/.test(phone)) {
    errors.phone =
      'Enter a Moroccan number, for example 0612345678 or +212612345678.'
  }

  if (customer.city.trim().length < 2) {
    errors.city = 'Enter your city.'
  }

  if (customer.address.trim().length < 10) {
    errors.address = 'Enter a full delivery address (street, building, area).'
  }

  return errors
}

export function getDeliveryFee(subtotal) {
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
}

export function makeReference() {
  const stamp = Date.now().toString(36).slice(-4).toUpperCase()
  const random = Math.random().toString(36).slice(2, 4).toUpperCase()
  return `CG-${stamp}${random}`
}
